<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Imports\QuestionsImport;
use App\Models\QuestionUpload;
use App\Services\Database\TransactionManager;
use App\Services\Import\DataIntegrityValidator;
use App\Services\Import\ImportAuditService;
use App\Services\Import\ImportTransactionService;
use Exception;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Enhanced Question Upload Job with Robust Transaction Handling
 * 
 * Features:
 * - Nested transaction support with savepoints
 * - Automatic deadlock detection and retry
 * - Data integrity validation
 * - Comprehensive audit trail
 * - Partial import capabilities
 * - Memory-optimized batch processing
 */
class QuestionUploadJobEnhanced implements ShouldQueue
{
    use InteractsWithQueue, Queueable, SerializesModels;

    /**
     * The number of times the job may be attempted.
     *
     * @var int
     */
    public $tries = 3;

    /**
     * The maximum number of seconds the job can run.
     *
     * @var int
     */
    public $timeout = 1800; // 30 minutes

    /**
     * Calculate the number of seconds to wait before retrying the job.
     *
     * @return array<int, int>
     */
    public function backoff(): array
    {
        return [60, 180, 300]; // 1 min, 3 min, 5 min
    }

    protected QuestionUpload $uploadRecord;
    protected string $progressKey;
    protected ImportTransactionService $transactionService;
    protected DataIntegrityValidator $integrityValidator;
    protected ImportAuditService $auditService;

    /**
     * Create a new job instance.
     */
    public function __construct(protected int $uploadId)
    {
        $this->uploadRecord = QuestionUpload::findOrFail($this->uploadId);
        $this->progressKey = "question_upload_progress_{$this->uploadId}";
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Initialize services
        $this->initializeServices();

        try {
            Log::channel('question_import')->info("Enhanced job started for upload {$this->uploadId}", [
                'upload_id' => $this->uploadId,
                'attempt' => $this->attempts(),
                'max_tries' => $this->tries,
            ]);

            // Start audit trail
            $this->auditService->startAudit($this->uploadRecord, [
                'job_attempt' => $this->attempts(),
                'job_id' => $this->job->getJobId() ?? 'unknown'
            ]);

            // Initialize progress tracking
            $this->updateProgress([
                'status' => 'initializing',
                'message' => 'Starting enhanced import process...',
                'progress' => 0,
                'processed_rows' => 0,
                'total_rows' => 0,
                'errors' => [],
                'warnings' => [],
            ]);

            // Update upload status
            $this->uploadRecord->update([
                'status' => QuestionUpload::STATUS_UPLOADING,
                'started_at' => now(),
                'errors' => null,
            ]);

            // Validate and prepare file
            $filePath = $this->validateAndPrepareFile();

            // Read and validate data
            $importData = $this->readAndValidateData($filePath);

            // Execute import with transaction management
            $importResult = $this->executeImportWithTransactions($importData, $filePath);

            // Handle import results
            $this->handleImportResults($importResult);

        } catch (Throwable $e) {
            $this->handleJobFailure($e);
        } finally {
            // Clean up resources
            $this->cleanupResources();
        }
    }

    /**
     * Initialize services
     */
    private function initializeServices(): void
    {
        $this->transactionService = new ImportTransactionService(new TransactionManager());
        $this->integrityValidator = new DataIntegrityValidator();
        $this->auditService = new ImportAuditService();

        // Configure services based on upload settings
        $this->transactionService
            ->setBatchSize(100)
            ->setAllowPartialImport(true);
    }

    /**
     * Validate and prepare file for import
     */
    private function validateAndPrepareFile(): string
    {
        $this->updateProgress([
            'status' => 'validating_file',
            'message' => 'Validating upload file...',
            'progress' => 5,
        ]);

        $filePath = "question/uploads/{$this->uploadRecord->file}";
        
        if (!Storage::exists($filePath)) {
            throw new Exception("Upload file not found: {$filePath}");
        }

        $fileSize = Storage::size($filePath);
        
        Log::channel('question_import')->info('Processing file', [
            'file_path' => $filePath,
            'file_size' => $fileSize,
            'upload_id' => $this->uploadId,
        ]);

        $this->auditService->recordValidation('file_check', [
            'file_exists' => true,
            'file_size' => $fileSize,
            'passed' => true
        ]);

        return $filePath;
    }

    /**
     * Read and validate import data
     */
    private function readAndValidateData(string $filePath): array
    {
        $this->updateProgress([
            'status' => 'reading_data',
            'message' => 'Reading and validating data...',
            'progress' => 10,
        ]);

        // Create temporary file
        $tempPath = $this->createTempFile($filePath);

        try {
            // Read data from file (simplified for example)
            $data = $this->parseImportFile($tempPath);

            $this->updateProgress([
                'status' => 'validating_data',
                'message' => 'Validating data integrity...',
                'progress' => 20,
                'total_rows' => count($data),
            ]);

            // Validate data integrity
            $validationResult = $this->integrityValidator->validateBeforeImport($data, [
                'strict' => false
            ]);

            $validationSummary = $this->integrityValidator->getValidationSummary();
            
            $this->auditService->recordValidation('data_integrity', $validationSummary);

            if (!$validationResult) {
                $errors = $this->integrityValidator->getErrors();
                
                // Log first 10 errors for debugging
                Log::channel('question_import')->error('Data validation failed', [
                    'upload_id' => $this->uploadId,
                    'errors_count' => count($errors),
                    'sample_errors' => array_slice($errors, 0, 10)
                ]);

                throw new Exception(
                    "Data validation failed with {$validationSummary['errors_count']} errors"
                );
            }

            // Handle warnings
            if ($validationSummary['warnings_count'] > 0) {
                Log::channel('question_import')->warning('Data validation warnings', [
                    'upload_id' => $this->uploadId,
                    'warnings_count' => $validationSummary['warnings_count'],
                    'sample_warnings' => array_slice($this->integrityValidator->getWarnings(), 0, 10)
                ]);
            }

            return $data;

        } finally {
            // Clean up temp file
            if (isset($tempPath) && file_exists($tempPath)) {
                unlink($tempPath);
            }
        }
    }

    /**
     * Execute import with transaction management
     */
    private function executeImportWithTransactions(array $data, string $filePath): array
    {
        $this->updateProgress([
            'status' => 'importing',
            'message' => 'Starting import with transaction management...',
            'progress' => 30,
        ]);

        // Configure transaction service
        $this->transactionService->onRollback(function ($upload, $error, $state) {
            Log::error('Import rollback triggered', [
                'upload_id' => $upload->id,
                'error' => $error->getMessage(),
                'processed' => $state['processed_rows'] ?? 0
            ]);

            $this->auditService->recordTransaction('rollback', [
                'reason' => $error->getMessage(),
                'processed_rows' => $state['processed_rows'] ?? 0
            ]);
        });

        // Execute import with transaction protection
        return $this->transactionService->executeImport(
            $this->uploadRecord,
            function ($transactionService, $upload) use ($data, $filePath) {
                // Create import instance
                $import = new QuestionsImport($this->uploadId, $this->progressKey);
                
                // Set up import with transaction service
                $import->setTransactionService($transactionService);
                $import->setAuditService($this->auditService);

                // Process import with enhanced error handling
                $tempPath = $this->createTempFile($filePath);
                
                try {
                    // Determine file type and import
                    $fileExtension = strtolower(pathinfo($tempPath, PATHINFO_EXTENSION));
                    
                    if (in_array($fileExtension, ['csv', 'txt'])) {
                        $import->import($tempPath, null, \Maatwebsite\Excel\Excel::CSV);
                    } elseif (in_array($fileExtension, ['xlsx', 'xls'])) {
                        $import->import($tempPath, null, \Maatwebsite\Excel\Excel::XLSX);
                    } else {
                        $import->import($tempPath);
                    }

                    // Force processing of remaining buffered rows
                    $import->flushBuffer();

                    // Get import statistics
                    return $import->getImportStats();

                } finally {
                    if (file_exists($tempPath)) {
                        unlink($tempPath);
                    }
                }
            },
            [
                'allow_partial' => true,
                'batch_size' => 100,
                'skip_duplicates' => true
            ]
        );
    }

    /**
     * Handle import results
     */
    private function handleImportResults(array $importResult): void
    {
        // Validate data integrity after import
        $postValidation = $this->integrityValidator->validateAfterImport($importResult);
        
        $this->auditService->recordValidation('post_import_integrity', [
            'checks' => $postValidation,
            'passed' => array_reduce($postValidation, function ($carry, $check) {
                return $carry && $check['passed'];
            }, true)
        ]);

        // Determine final status
        $totalErrors = $importResult['total_errors'] ?? 0;
        $successfulImports = $importResult['successful_imports'] ?? 0;
        $totalRows = $importResult['total_rows'] ?? 0;

        if ($totalErrors > 0 && $successfulImports > 0) {
            // Partial success
            $this->handlePartialSuccess($importResult);
        } elseif ($totalErrors > 0 && $successfulImports === 0) {
            // Complete failure
            $this->handleCompleteFailure($importResult);
        } else {
            // Complete success
            $this->handleCompleteSuccess($importResult);
        }

        // Complete audit trail
        $this->auditService->completeAudit(
            $this->uploadRecord->status,
            $importResult
        );
    }

    /**
     * Handle complete success
     */
    private function handleCompleteSuccess(array $stats): void
    {
        $this->updateProgress([
            'status' => 'completed',
            'message' => 'Import completed successfully!',
            'progress' => 100,
            'processed_rows' => $stats['successful_imports'],
            'total_rows' => $stats['total_rows'],
        ]);

        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_UPLOADED,
            'completed_at' => now(),
            'statistics' => $stats,
        ]);

        Log::channel('question_import')->info('Import completed successfully', [
            'upload_id' => $this->uploadId,
            'total_rows' => $stats['total_rows'],
            'successful_imports' => $stats['successful_imports'],
        ]);
    }

    /**
     * Handle partial success
     */
    private function handlePartialSuccess(array $stats): void
    {
        $this->updateProgress([
            'status' => 'completed_with_errors',
            'message' => "Import completed with {$stats['total_errors']} errors",
            'progress' => 100,
            'processed_rows' => $stats['successful_imports'],
            'total_rows' => $stats['total_rows'],
            'errors' => $stats['errors'] ?? [],
        ]);

        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_UPLOADED,
            'completed_at' => now(),
            'statistics' => $stats,
            'errors' => $stats['detailed_errors'] ?? [],
        ]);

        Log::channel('question_import')->warning('Import completed with errors', [
            'upload_id' => $this->uploadId,
            'successful_imports' => $stats['successful_imports'],
            'total_errors' => $stats['total_errors'],
        ]);
    }

    /**
     * Handle complete failure
     */
    private function handleCompleteFailure(array $stats): void
    {
        $this->updateProgress([
            'status' => 'failed',
            'message' => 'Import failed completely',
            'progress' => 0,
            'errors' => $stats['detailed_errors'] ?? [],
        ]);

        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_FAILED,
            'completed_at' => now(),
            'statistics' => $stats,
            'errors' => $stats['detailed_errors'] ?? [],
        ]);

        throw new Exception("Import failed with {$stats['total_errors']} errors");
    }

    /**
     * Handle job failure
     */
    private function handleJobFailure(Throwable $e): void
    {
        Log::channel('question_import')->error('Job execution failed', [
            'upload_id' => $this->uploadId,
            'exception' => get_class($e),
            'message' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);

        $this->auditService->recordError(
            get_class($e),
            $e->getMessage(),
            ['trace' => $e->getTraceAsString()]
        );

        $this->updateProgress([
            'status' => 'failed',
            'message' => 'Import failed: ' . $e->getMessage(),
            'progress' => 0,
            'errors' => [
                [
                    'type' => 'system_error',
                    'message' => $e->getMessage(),
                ],
            ],
        ]);

        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_FAILED,
            'completed_at' => now(),
            'errors' => [
                'type' => get_class($e),
                'message' => $e->getMessage(),
            ],
        ]);

        $this->auditService->completeAudit('failed', [
            'error' => $e->getMessage()
        ]);

        // Re-throw if should retry
        if ($this->shouldRetry($e)) {
            throw $e;
        }
    }

    /**
     * Clean up resources
     */
    private function cleanupResources(): void
    {
        // Clear progress cache
        Cache::forget($this->progressKey);

        // Force garbage collection
        gc_collect_cycles();

        Log::channel('question_import')->info('Job resources cleaned up', [
            'upload_id' => $this->uploadId,
            'memory_usage' => memory_get_usage(true) / 1024 / 1024 . 'MB',
            'peak_memory' => memory_get_peak_usage(true) / 1024 / 1024 . 'MB',
        ]);
    }

    /**
     * Parse import file (simplified)
     */
    private function parseImportFile(string $filePath): array
    {
        // This is a simplified version - actual implementation would use
        // the Excel package or CSV parser
        $data = [];
        $rowNumber = 1;

        // Add row numbers to data
        // In real implementation, this would be done during file parsing
        // Here we're just returning empty array as placeholder
        
        return $data;
    }

    /**
     * Create temporary file
     */
    private function createTempFile(string $filePath): string
    {
        $fileContents = Storage::get($filePath);
        if (empty($fileContents)) {
            throw new Exception("File is empty or could not be read: {$filePath}");
        }

        $originalExtension = strtolower(pathinfo($this->uploadRecord->file, PATHINFO_EXTENSION));
        $tempDir = sys_get_temp_dir();
        $tempFileName = 'question_import_' . uniqid() . '.' . $originalExtension;
        $tempPath = $tempDir . DIRECTORY_SEPARATOR . $tempFileName;

        if (file_put_contents($tempPath, $fileContents) === false) {
            throw new Exception('Could not write to temporary file');
        }

        return $tempPath;
    }

    /**
     * Update progress
     */
    private function updateProgress(array $data): void
    {
        $progress = array_merge([
            'upload_id' => $this->uploadId,
            'updated_at' => now()->toISOString(),
        ], $data);

        Cache::put($this->progressKey, $progress, now()->addMinutes(60));

        Log::channel('question_import')->debug('Progress update', [
            'upload_id' => $this->uploadId,
            'status' => $data['status'] ?? 'unknown',
            'progress' => $data['progress'] ?? 0,
        ]);
    }

    /**
     * Determine if job should be retried
     */
    private function shouldRetry(Throwable $e): bool
    {
        $retryableExceptions = [
            \Illuminate\Database\QueryException::class,
            \GuzzleHttp\Exception\ConnectException::class,
            \GuzzleHttp\Exception\RequestException::class,
            \Illuminate\Http\Client\ConnectionException::class,
        ];

        foreach ($retryableExceptions as $exception) {
            if ($e instanceof $exception) {
                return true;
            }
        }

        return false;
    }

    /**
     * Handle a job failure.
     */
    public function failed(Throwable $e): void
    {
        Log::channel('question_import')->error('Job failed permanently', [
            'upload_id' => $this->uploadId,
            'exception' => get_class($e),
            'message' => $e->getMessage(),
            'attempts' => $this->attempts(),
        ]);

        $this->uploadRecord?->update([
            'status' => QuestionUpload::STATUS_FAILED,
            'completed_at' => now(),
            'errors' => [
                'type' => 'job_failed',
                'message' => $e->getMessage(),
                'attempts' => $this->attempts(),
            ],
        ]);
    }
}