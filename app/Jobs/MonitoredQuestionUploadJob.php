<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Imports\MonitoredQuestionsImport;
use App\Models\QuestionUpload;
use App\Services\ErrorPatternDetector;
use App\Services\ImportMonitoringService;
use App\Traits\TracksImportActivity;
use Exception;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

class MonitoredQuestionUploadJob implements ShouldQueue
{
    use InteractsWithQueue, Queueable, SerializesModels, TracksImportActivity;

    /**
     * The number of times the job may be attempted.
     *
     * @var int
     */
    public $tries = 5;

    /**
     * The maximum number of seconds the job can run.
     *
     * @var int
     */
    public $timeout = 3600; // 60 minutes (1 hour)

    /**
     * The number of seconds to wait before retrying the job.
     *
     * @var int
     */
    public $backoff = 10;

    /**
     * Calculate the number of seconds to wait before retrying the job.
     *
     * @return array<int, int>
     */
    public function backoff(): array
    {
        return [
            10,   // 10 seconds
            30,   // 30 seconds  
            90,   // 1.5 minutes
            270,  // 4.5 minutes
            810   // 13.5 minutes
        ];
    }

    /**
     * The maximum number of unhandled exceptions to allow before failing.
     *
     * @var int
     */
    public $maxExceptions = 3;

    /**
     * Determine the time at which the job should timeout.
     *
     * @return \DateTime
     */
    public function retryUntil()
    {
        return now()->addHours(2);
    }

    protected $uploadRecord;
    protected $progressKey;
    protected $uploadId;
    protected ImportMonitoringService $monitor;
    protected ErrorPatternDetector $errorDetector;
    protected array $stats = [];

    /**
     * Create a new job instance.
     */
    public function __construct(protected $upload)
    {
        $this->uploadRecord = QuestionUpload::query()
            ->where('id', $this->upload)
            ->first();
        
        if ($this->uploadRecord) {
            $this->uploadId = $this->uploadRecord->uuid;
            $this->progressKey = "question_upload_progress_{$this->uploadId}";
        }
    }

    /**
     * Execute the job with comprehensive monitoring.
     */
    public function handle(): void
    {
        // Initialize monitoring and error detection
        $this->monitor = new ImportMonitoringService($this->uploadId);
        $this->errorDetector = new ErrorPatternDetector($this->uploadId);
        
        // Set memory limit for large file processing
        ini_set('memory_limit', '1024M');
        
        // Enable garbage collection
        gc_enable();
        
        // Initialize stats for activity tracking
        $this->stats = [
            'start_time' => now(),
            'processed_rows' => 0,
            'successful_imports' => 0,
            'total_errors' => 0,
        ];
        
        try {
            // Log job start with structured data
            Log::channel('csv_import_json')->info("Import job started", [
                'upload_id' => $this->uploadId,
                'attempt' => $this->attempts(),
                'max_tries' => $this->tries,
                'memory_limit' => ini_get('memory_limit'),
                'max_execution_time' => ini_get('max_execution_time'),
                'memory_usage_start' => memory_get_usage(true),
                'user_id' => $this->uploadRecord->uploaded_by_id ?? null,
            ]);
            
            // Track import start activity
            $this->logImportStart([
                'file_name' => $this->uploadRecord->name,
                'file_size' => Storage::size("question/uploads/{$this->uploadRecord->file}") ?? 0,
                'uploaded_by' => $this->uploadRecord->uploadedBy?->name ?? 'System',
            ]);
            
            // Monitor checkpoint
            $this->monitor->checkpoint('job_start', [
                'attempt' => $this->attempts(),
                'upload_id' => $this->uploadId,
            ]);

            if (!$this->uploadRecord) {
                throw new Exception("Upload record not found for ID: {$this->upload}");
            }

            // Initialize progress tracking with monitoring data
            $this->updateEnhancedProgress([
                'status' => 'starting',
                'message' => 'Initializing import process...',
                'progress' => 0,
                'processed_rows' => 0,
                'total_rows' => 0,
                'errors' => [],
                'warnings' => [],
                'monitoring' => [
                    'memory_usage' => memory_get_usage(true),
                    'start_time' => now()->toISOString(),
                ],
            ]);

            // Update upload status to processing
            $this->uploadRecord->update([
                'status' => QuestionUpload::STATUS_UPLOADING,
                'started_at' => now(),
                'errors' => null,
            ]);

            // Validate file exists
            $filePath = "question/uploads/{$this->uploadRecord->file}";
            if (!Storage::exists($filePath)) {
                throw new Exception("Upload file not found: {$filePath}");
            }

            $this->updateEnhancedProgress([
                'status' => 'reading_file',
                'message' => 'Reading and validating file...',
                'progress' => 10,
            ]);

            // Get file size for progress tracking
            $fileSize = Storage::size($filePath);
            
            // Monitor file processing
            $this->monitor->checkpoint('file_read_start', [
                'file_path' => $filePath,
                'file_size' => $fileSize,
            ]);

            // Create temporary file with error handling
            $tempPath = $this->createTempFile($filePath);
            $preprocessedPath = $tempPath;

            try {
                // Initialize monitored import
                $questionUpload = new MonitoredQuestionsImport($this->uploadId, $this->progressKey);

                $this->updateEnhancedProgress([
                    'status' => 'processing',
                    'message' => 'Processing questions...',
                    'progress' => 20,
                ]);

                // Monitor import start
                $this->monitor->checkpoint('import_start');

                // Start database transaction for data integrity
                DB::beginTransaction();

                // Import with monitoring
                $fileExtension = strtolower(pathinfo($tempPath, PATHINFO_EXTENSION));
                
                $this->performImport($questionUpload, $preprocessedPath, $fileExtension);
                
                // Force processing of any remaining buffered rows
                $this->processRemainingBuffer($questionUpload);

                // Get stats after all processing is complete
                $importStats = $questionUpload->getImportStats();
                $this->stats = array_merge($this->stats, $importStats);

                // Monitor import completion
                $this->monitor->checkpoint('import_complete', [
                    'stats' => $importStats,
                ]);

                // Handle import results
                $this->handleImportResults($importStats);

            } finally {
                // Always clean up temp file
                if (file_exists($tempPath)) {
                    unlink($tempPath);
                }
                
                // Force garbage collection to free memory
                gc_collect_cycles();
                
                // Final monitoring checkpoint
                $this->monitor->checkpoint('cleanup_complete', [
                    'memory_usage' => memory_get_usage(true),
                    'peak_memory' => memory_get_peak_usage(true),
                ]);
            }

        } catch (\Maatwebsite\Excel\Validators\ValidationException $e) {
            DB::rollBack();
            $this->handleValidationException($e);
        } catch (Throwable $e) {
            DB::rollBack();
            $this->handleGeneralException($e);
        } finally {
            // Log import completion
            $this->logImportComplete();
            
            // Generate and save monitoring report
            $report = $this->monitor->generateReport();
            $this->saveMonitoringReport($report);
            
            // Clear progress cache after completion
            Cache::forget($this->progressKey);
            
            // Log final metrics
            Log::channel('csv_import_json')->info('Import job completed', [
                'upload_id' => $this->uploadId,
                'duration' => now()->diffInSeconds($this->stats['start_time']),
                'memory_peak' => memory_get_peak_usage(true),
                'stats' => $this->stats,
            ]);
        }
    }

    /**
     * Perform the actual import with monitoring
     */
    protected function performImport($questionUpload, $preprocessedPath, $fileExtension): void
    {
        try {
            if (in_array($fileExtension, ['csv', 'txt'])) {
                Log::channel('csv_import_json')->info('Importing CSV file', [
                    'upload_id' => $this->uploadId,
                    'extension' => $fileExtension,
                ]);
                
                $questionUpload->import($preprocessedPath, null, \Maatwebsite\Excel\Excel::CSV);
                
            } elseif (in_array($fileExtension, ['xlsx', 'xls'])) {
                Log::channel('csv_import_json')->info('Importing Excel file', [
                    'upload_id' => $this->uploadId,
                    'extension' => $fileExtension,
                ]);
                
                $questionUpload->import($preprocessedPath, null, \Maatwebsite\Excel\Excel::XLSX);
                
            } else {
                // Try auto-detection for other formats
                $questionUpload->import($preprocessedPath);
            }
        } catch (Exception $e) {
            // Analyze error pattern
            $errorAnalysis = $this->errorDetector->analyzeError($e->getMessage(), [
                'file_extension' => $fileExtension,
                'upload_id' => $this->uploadId,
            ]);
            
            // Log error analysis
            Log::channel('error_patterns')->warning('Import error analyzed', $errorAnalysis);
            
            // If it's a reader type issue, try CSV as fallback
            if (strpos($e->getMessage(), 'ReaderType or WriterType') !== false) {
                Log::channel('csv_import_json')->warning('File type detection failed, retrying with CSV reader', [
                    'upload_id' => $this->uploadId,
                    'error' => $e->getMessage(),
                ]);
                
                $questionUpload->import($preprocessedPath, null, \Maatwebsite\Excel\Excel::CSV);
            } else {
                throw $e;
            }
        }
    }

    /**
     * Process remaining buffer
     */
    protected function processRemainingBuffer($questionUpload): void
    {
        try {
            $reflection = new \ReflectionClass($questionUpload);
            $bufferProperty = $reflection->getProperty('rowBuffer');
            $bufferProperty->setAccessible(true);
            $remainingBuffer = $bufferProperty->getValue($questionUpload);
            
            if (!empty($remainingBuffer)) {
                $this->monitor->checkpoint('processing_remaining_buffer', [
                    'buffer_size' => count($remainingBuffer),
                ]);
                
                $processBatchMethod = $reflection->getMethod('processBatch');
                $processBatchMethod->setAccessible(true);
                $processBatchMethod->invoke($questionUpload);
            }
        } catch (\Exception $e) {
            Log::warning('Could not process remaining buffer', [
                'upload_id' => $this->uploadId,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Handle import results based on success/failure
     */
    protected function handleImportResults(array $importStats): void
    {
        if ($importStats['total_errors'] > 0 && $importStats['successful_imports'] > 0) {
            // Partial success
            $this->handlePartialSuccess($importStats);
            
        } elseif ($importStats['total_errors'] > 0) {
            // Complete failure
            DB::rollBack();
            
            // Analyze error patterns
            foreach ($importStats['errors'] as $error) {
                $this->errorDetector->analyzeError($error['message'] ?? '', [
                    'row_number' => $error['row_number'] ?? null,
                    'upload_id' => $this->uploadId,
                ]);
            }
            
            // Save detailed errors
            $this->uploadRecord->update([
                'status' => QuestionUpload::STATUS_FAILED,
                'completed_at' => now(),
                'statistics' => $importStats,
                'errors' => $importStats['detailed_errors'] ?? [],
            ]);
            
            // Log import error
            $this->logImportError('complete_failure', "Import failed with {$importStats['total_errors']} errors", [
                'total_errors' => $importStats['total_errors'],
            ]);
            
            throw new Exception("Import failed with {$importStats['total_errors']} errors");
            
        } elseif ($importStats['successful_imports'] === 0 && $importStats['duplicate_questions'] > 0) {
            // All duplicates
            DB::commit();
            $this->handleAllDuplicates($importStats);
            
        } else {
            // Complete success
            DB::commit();
            $this->handleCompleteSuccess($importStats);
            
            // Log milestones
            if ($importStats['successful_imports'] >= 100) {
                $this->logImportMilestone($importStats['successful_imports']);
            }
        }
    }

    /**
     * Update progress with enhanced monitoring data
     */
    protected function updateEnhancedProgress(array $data): void
    {
        // Add monitoring metrics to progress
        $data['monitoring'] = array_merge($data['monitoring'] ?? [], [
            'memory_current' => memory_get_usage(true),
            'memory_peak' => memory_get_peak_usage(true),
            'timestamp' => now()->toISOString(),
        ]);
        
        Cache::put($this->progressKey, $data, now()->addMinutes(60));
        
        // Also update stats for tracking
        if (isset($data['processed_rows'])) {
            $this->stats['processed_rows'] = $data['processed_rows'];
        }
        if (isset($data['successful_imports'])) {
            $this->stats['successful_imports'] = $data['successful_imports'];
        }
        if (isset($data['total_errors'])) {
            $this->stats['total_errors'] = $data['total_errors'];
        }
    }

    /**
     * Create temporary file for processing
     */
    protected function createTempFile(string $filePath): string
    {
        $content = Storage::get($filePath);
        $tempPath = sys_get_temp_dir() . '/' . uniqid('import_') . '.csv';
        file_put_contents($tempPath, $content);
        
        $this->monitor->checkpoint('temp_file_created', [
            'temp_path' => $tempPath,
            'size' => strlen($content),
        ]);
        
        return $tempPath;
    }

    /**
     * Handle validation exception with monitoring
     */
    protected function handleValidationException(\Maatwebsite\Excel\Validators\ValidationException $e): void
    {
        $failures = $e->failures();
        $errors = [];
        
        foreach ($failures as $failure) {
            $errorData = [
                'row' => $failure->row(),
                'attribute' => $failure->attribute(),
                'errors' => $failure->errors(),
                'values' => $failure->values(),
            ];
            
            $errors[] = $errorData;
            
            // Analyze each validation error
            foreach ($failure->errors() as $error) {
                $this->errorDetector->analyzeError($error, [
                    'row' => $failure->row(),
                    'attribute' => $failure->attribute(),
                    'upload_id' => $this->uploadId,
                ]);
            }
        }
        
        // Update record with validation errors
        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_FAILED,
            'completed_at' => now(),
            'errors' => json_encode($errors),
            'statistics' => [
                'validation_errors' => count($errors),
                'error_details' => $errors,
            ],
        ]);
        
        // Log validation failure
        $this->logImportError('validation_failure', 'Import failed due to validation errors', [
            'error_count' => count($errors),
        ]);
        
        Log::channel('csv_import_json')->error('Validation failed', [
            'upload_id' => $this->uploadId,
            'errors' => $errors,
        ]);
    }

    /**
     * Handle general exception with monitoring
     */
    protected function handleGeneralException(Throwable $e): void
    {
        // Analyze error pattern
        $errorAnalysis = $this->errorDetector->analyzeError($e->getMessage(), [
            'error_type' => get_class($e),
            'upload_id' => $this->uploadId,
            'attempt' => $this->attempts(),
        ]);
        
        // Update record with error
        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_FAILED,
            'completed_at' => now(),
            'errors' => json_encode([
                'message' => $e->getMessage(),
                'type' => get_class($e),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'analysis' => $errorAnalysis,
            ]),
        ]);
        
        // Log critical error
        Log::channel('csv_import_json')->critical('Import job failed', [
            'upload_id' => $this->uploadId,
            'error' => $e->getMessage(),
            'error_type' => get_class($e),
            'attempt' => $this->attempts(),
            'error_analysis' => $errorAnalysis,
            'trace' => array_slice($e->getTrace(), 0, 5),
        ]);
        
        // Log import error activity
        $this->logImportError('exception', $e->getMessage(), [
            'error_type' => get_class($e),
            'attempt' => $this->attempts(),
        ]);
        
        // Re-throw for job retry logic
        throw $e;
    }

    /**
     * Handle partial success
     */
    protected function handlePartialSuccess(array $importStats): void
    {
        DB::commit();
        
        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_UPLOADED,
            'completed_at' => now(),
            'statistics' => $importStats,
            'errors' => json_encode($importStats['errors'] ?? []),
        ]);
        
        $this->updateEnhancedProgress([
            'status' => 'completed_with_errors',
            'message' => "Import completed with {$importStats['successful_imports']} successes and {$importStats['total_errors']} errors",
            'progress' => 100,
            'processed_rows' => $importStats['processed_rows'],
            'successful_imports' => $importStats['successful_imports'],
            'total_errors' => $importStats['total_errors'],
        ]);
    }

    /**
     * Handle all duplicates scenario
     */
    protected function handleAllDuplicates(array $importStats): void
    {
        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_UPLOADED,
            'completed_at' => now(),
            'statistics' => $importStats,
        ]);
        
        $this->updateEnhancedProgress([
            'status' => 'completed_all_duplicates',
            'message' => "All {$importStats['duplicate_questions']} questions were duplicates",
            'progress' => 100,
            'processed_rows' => $importStats['processed_rows'],
            'duplicate_questions' => $importStats['duplicate_questions'],
        ]);
    }

    /**
     * Handle complete success
     */
    protected function handleCompleteSuccess(array $importStats): void
    {
        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_UPLOADED,
            'completed_at' => now(),
            'statistics' => $importStats,
        ]);
        
        $this->updateEnhancedProgress([
            'status' => 'completed',
            'message' => "Successfully imported {$importStats['successful_imports']} questions",
            'progress' => 100,
            'processed_rows' => $importStats['processed_rows'],
            'successful_imports' => $importStats['successful_imports'],
        ]);
    }

    /**
     * Save monitoring report to database
     */
    protected function saveMonitoringReport(array $report): void
    {
        try {
            $this->uploadRecord->update([
                'statistics' => array_merge(
                    $this->uploadRecord->statistics ?? [],
                    ['monitoring_report' => $report]
                ),
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to save monitoring report', [
                'upload_id' => $this->uploadId,
                'error' => $e->getMessage(),
            ]);
        }
    }
}