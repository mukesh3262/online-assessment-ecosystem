<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Imports\QuestionsImport;
use App\Imports\QuestionsPartialImport;
use App\Models\QuestionUpload;
use App\Services\PartialImportService;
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

class QuestionUploadJob implements ShouldQueue
{
    use InteractsWithQueue, Queueable, SerializesModels;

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
     * Using exponential backoff: 10s, 30s, 90s, 270s, 810s
     *
     * @var int
     */
    public $backoff = 10;

    /**
     * Calculate the number of seconds to wait before retrying the job.
     * Implements exponential backoff with jitter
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

    /**
     * Create a new job instance.
     */
    public function __construct(protected $upload)
    {
        $this->uploadRecord = QuestionUpload::query()
            ->where('id', $this->upload)
            ->first();
        $this->progressKey = "question_upload_progress_{$this->upload}";
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Set memory limit for large file processing
        ini_set('memory_limit', '1024M');
        
        // Enable garbage collection
        gc_enable();
        
        try {
            Log::channel('question_import')->info("Job started for upload {$this->upload}", [
                'upload_id' => $this->upload,
                'attempt' => $this->attempts(),
                'max_tries' => $this->tries,
                'memory_limit' => ini_get('memory_limit'),
                'memory_usage_start' => memory_get_usage(true) / 1024 / 1024 . 'MB',
            ]);
            
            // Add early debug logging
            Log::channel('question_import')->info("About to check upload record", [
                'upload_id' => $this->upload,
                'upload_record_exists' => !is_null($this->uploadRecord)
            ]);

            if (! $this->uploadRecord) {
                throw new Exception("Upload record not found for ID: {$this->upload}");
            }

            // Initialize progress tracking
            $this->updateProgress([
                'status' => 'starting',
                'message' => 'Initializing import process...',
                'progress' => 0,
                'processed_rows' => 0,
                'total_rows' => 0,
                'errors' => [],
                'warnings' => [],
            ]);

            // Update upload status to processing
            $this->uploadRecord->update([
                'status' => QuestionUpload::STATUS_UPLOADING,
                'started_at' => now(),
                'errors' => null,
            ]);

            // Validate file exists
            $filePath = "question/uploads/{$this->uploadRecord->file}";
            if (! Storage::exists($filePath)) {
                throw new Exception("Upload file not found: {$filePath}");
            }

            $this->updateProgress([
                'status' => 'reading_file',
                'message' => 'Reading and validating file...',
                'progress' => 10,
            ]);

            // Get file size for progress tracking
            $fileSize = Storage::size($filePath);
            Log::channel('question_import')->info('Processing file', [
                'file_path' => $filePath,
                'file_size' => $fileSize,
            ]);

            // Create temporary file with error handling
            $tempPath = $this->createTempFile($filePath);
            
            // Skip pre-processing for now to isolate the issue
            $preprocessedPath = $tempPath;

            try {
                // Get import options from upload record or use defaults
                $importOptions = $this->uploadRecord->import_options ?? [
                    'duplicate_handling' => $this->uploadRecord->duplicate_handling ?? 'skip',
                    'continue_on_error' => $this->uploadRecord->continue_on_error ?? true,
                    'auto_fix_errors' => true,
                    'validate_before_save' => true,
                    'use_transactions' => true,
                    'batch_size' => $this->uploadRecord->batch_size ?? 50,
                ];
                
                // Check if we should use partial import (default to true for better error handling)
                $usePartialImport = $importOptions['continue_on_error'] ?? true;
                
                if ($usePartialImport) {
                    // Use new partial import with enhanced error recovery
                    $questionUpload = new QuestionsPartialImport($this->upload, $this->progressKey, $importOptions);
                    Log::channel('question_import')->info('Using partial import with error recovery', [
                        'upload_id' => $this->upload,
                        'options' => $importOptions,
                    ]);
                } else {
                    // Use original import (for backward compatibility)
                    $questionUpload = new QuestionsImport($this->upload, $this->progressKey);
                    Log::channel('question_import')->info('Using standard import', [
                        'upload_id' => $this->upload,
                    ]);
                }

                $this->updateProgress([
                    'status' => 'processing',
                    'message' => 'Processing questions...',
                    'progress' => 20,
                ]);

                // Start database transaction for data integrity
                DB::beginTransaction();

                // Import with explicit reader type based on file extension
                $fileExtension = strtolower(pathinfo($tempPath, PATHINFO_EXTENSION));
                
                try {
                    // Determine the reader type based on file extension
                    if (in_array($fileExtension, ['csv', 'txt'])) {
                        // For CSV files, always use explicit CSV reader type
                        Log::channel('question_import')->info('Importing with explicit CSV reader', [
                            'upload_id' => $this->upload,
                            'temp_path' => $tempPath,
                            'extension' => $fileExtension,
                        ]);
                        
                        try {
                            $questionUpload->import($preprocessedPath, null, \Maatwebsite\Excel\Excel::CSV);
                        } catch (\Exception $importException) {
                            Log::channel('question_import')->error('CSV import failed', [
                                'upload_id' => $this->upload,
                                'error' => $importException->getMessage(),
                                'trace' => $importException->getTraceAsString()
                            ]);
                            throw $importException;
                        }
                    } elseif (in_array($fileExtension, ['xlsx', 'xls'])) {
                        // For Excel files, use explicit XLSX reader type
                        Log::channel('question_import')->info('Importing with explicit XLSX reader', [
                            'upload_id' => $this->upload,
                            'temp_path' => $tempPath,
                            'extension' => $fileExtension,
                        ]);
                        $questionUpload->import($preprocessedPath, null, \Maatwebsite\Excel\Excel::XLSX);
                    } else {
                        // Try auto-detection for other formats
                        $questionUpload->import($preprocessedPath);
                    }
                } catch (Exception $e) {
                    // If import still fails, try with CSV as a fallback
                    if (strpos($e->getMessage(), 'ReaderType or WriterType') !== false) {
                        Log::channel('question_import')->warning('File type detection failed, retrying with CSV reader', [
                            'upload_id' => $this->upload,
                            'temp_path' => $tempPath,
                            'error' => $e->getMessage(),
                        ]);
                        $questionUpload->import($preprocessedPath, null, \Maatwebsite\Excel\Excel::CSV);
                    } else {
                        throw $e;
                    }
                }

                // Force processing of any remaining buffered rows safely
                try {
                    if (method_exists($questionUpload, 'processBatch')) {
                        // Call processBatch method if it exists - the destructor should handle remaining buffer
                        $questionUpload->processBatch();
                    }
                } catch (\Exception $bufferException) {
                    Log::channel('question_import')->warning('Buffer processing failed', [
                        'upload_id' => $this->upload,
                        'error' => $bufferException->getMessage(),
                    ]);
                    // Continue processing - this is not critical
                }

                // Get stats after all processing is complete
                $importStats = $questionUpload->getImportStats();
                
                // Ensure required keys exist in stats with defaults
                $importStats = array_merge([
                    'total_errors' => 0,
                    'successful_imports' => 0,
                    'failed_imports' => 0,
                    'processed_rows' => 0,
                    'duplicate_questions' => 0,
                    'errors' => [],
                    'detailed_errors' => []
                ], $importStats);
                
                // Get failed rows for potential recovery
                $failedRows = method_exists($questionUpload, 'getFailedRows') ? $questionUpload->getFailedRows() : [];
                $recoverableErrors = method_exists($questionUpload, 'getRecoverableErrors') ? $questionUpload->getRecoverableErrors() : [];

                if (($importStats['total_errors'] ?? 0) > 0 && ($importStats['successful_imports'] ?? 0) > 0) {
                    // Partial success - some rows imported successfully
                    $this->handlePartialSuccess($importStats, $failedRows, $recoverableErrors);
                } elseif (($importStats['total_errors'] ?? 0) > 0) {
                    // Complete failure - but save error details first
                    DB::rollBack();
                    
                    // Save detailed errors and complete gracefully (no exception)
                    $this->uploadRecord->update([
                        'status' => QuestionUpload::STATUS_FAILED,
                        'completed_at' => now(),
                        'statistics' => $importStats,
                        'errors' => $importStats['detailed_errors'] ?? [],
                        'failed_rows' => ($importStats['total_errors'] ?? 0),
                        'total_rows' => ($importStats['processed_rows'] ?? 0),
                    ]);
                    
                    // Log the failure without throwing exception
                    Log::channel('question_import')->info('Import completed with validation errors', [
                        'upload_id' => $this->upload,
                        'total_errors' => ($importStats['total_errors'] ?? 0),
                        'error_summary' => array_slice($importStats['detailed_errors'] ?? [], 0, 5)
                    ]);
                    
                    return; // Complete the job successfully (status already set to failed)
                } elseif (($importStats['successful_imports'] ?? 0) === 0 && ($importStats['duplicate_questions'] ?? 0) > 0) {
                    // All duplicates scenario
                    DB::commit();
                    $this->handleAllDuplicates($importStats);
                } else {
                    // Complete success with new questions
                    DB::commit();
                    $this->handleCompleteSuccess($importStats);
                }

            } finally {
                // Always clean up temp file
                if (file_exists($tempPath)) {
                    unlink($tempPath);
                }
                
                // Force garbage collection to free memory
                gc_collect_cycles();
                
                // Log memory usage
                Log::channel('question_import')->info('Memory usage after import', [
                    'upload_id' => $this->upload,
                    'memory_usage' => memory_get_usage(true) / 1024 / 1024 . 'MB',
                    'peak_memory' => memory_get_peak_usage(true) / 1024 / 1024 . 'MB',
                ]);
            }

        } catch (\Maatwebsite\Excel\Validators\ValidationException $e) {
            DB::rollBack();
            $this->handleValidationException($e);
        } catch (Throwable $e) {
            DB::rollBack();
            $this->handleGeneralException($e);
        } finally {
            // Clear progress cache after completion
            Cache::forget($this->progressKey);
        }
    }

    /**
     * Pre-process CSV to handle large base64 content that might break Excel parsing
     */
    private function preprocessCSVForLargeContent(string $tempPath): string
    {
        try {
            Log::channel('question_import')->info('Pre-processing CSV for large content', [
                'upload_id' => $this->upload,
                'original_file' => $tempPath
            ]);

            $content = file_get_contents($tempPath);
            $base64ReplacementMap = [];
            $replacementCounter = 0;

            // Replace large base64 strings with temporary placeholders for CSV parsing
            $processedContent = preg_replace_callback(
                '/data:image\/([^;]+);base64,([A-Za-z0-9+\/=\s]{1000,})/', // Only process large base64 (1000+ chars)
                function($matches) use (&$base64ReplacementMap, &$replacementCounter) {
                    $replacementCounter++;
                    $placeholder = "BASE64_IMAGE_PLACEHOLDER_{$replacementCounter}";
                    
                    // Store the original data for later restoration
                    $base64ReplacementMap[$placeholder] = $matches[0];
                    
                    return $placeholder;
                },
                $content
            );

            // Create new preprocessed file
            $preprocessedPath = $tempPath . '_preprocessed.csv';
            file_put_contents($preprocessedPath, $processedContent);

            // Store the replacement map for the import class to use
            $this->storeBase64ReplacementMap($base64ReplacementMap);

            Log::channel('question_import')->info('CSV pre-processing completed', [
                'upload_id' => $this->upload,
                'original_size' => strlen($content),
                'processed_size' => strlen($processedContent),
                'base64_replacements' => $replacementCounter,
                'preprocessed_file' => $preprocessedPath
            ]);

            return $preprocessedPath;

        } catch (\Exception $e) {
            Log::channel('question_import')->warning('CSV pre-processing failed, using original file', [
                'upload_id' => $this->upload,
                'error' => $e->getMessage()
            ]);
            
            // If pre-processing fails, use original file
            return $tempPath;
        }
    }

    /**
     * Store base64 replacement map for import class to restore content
     */
    private function storeBase64ReplacementMap(array $map): void
    {
        if (!empty($map)) {
            $cacheKey = "base64_map_{$this->upload}";
            \Cache::put($cacheKey, $map, now()->addHours(2));
            
            Log::channel('question_import')->info('Stored base64 replacement map', [
                'upload_id' => $this->upload,
                'cache_key' => $cacheKey,
                'replacements' => count($map)
            ]);
        }
    }

    /**
     * Create temporary file with proper error handling
     */
    private function createTempFile(string $filePath): string
    {
        try {
            $fileContents = Storage::get($filePath);
            if (empty($fileContents)) {
                throw new Exception("File is empty or could not be read: {$filePath}");
            }

            // Get the original file extension to preserve it for Excel package
            $originalExtension = strtolower(pathinfo($this->uploadRecord->file, PATHINFO_EXTENSION));
            
            // Create temp file with proper extension from the start
            $tempDir = sys_get_temp_dir();
            $tempFileName = 'question_import_' . uniqid() . '.' . $originalExtension;
            $tempPath = $tempDir . DIRECTORY_SEPARATOR . $tempFileName;

            if (file_put_contents($tempPath, $fileContents) === false) {
                throw new Exception('Could not write to temporary file');
            }

            // Log the temp file creation for debugging
            Log::channel('question_import')->info('Temp file created', [
                'original_file' => $filePath,
                'temp_path' => $tempPath,
                'extension' => $originalExtension,
                'file_size' => strlen($fileContents),
            ]);

            return $tempPath;

        } catch (Throwable $e) {
            Log::channel('question_import')->error('Failed to create temp file', [
                'file_path' => $filePath,
                'error' => $e->getMessage(),
            ]);
            throw new Exception('File processing error: '.$e->getMessage());
        }
    }

    /**
     * Update progress in cache for real-time tracking
     */
    private function updateProgress(array $data): void
    {
        $progress = array_merge([
            'upload_id' => $this->upload,
            'updated_at' => now()->toISOString(),
        ], $data);

        Cache::put($this->progressKey, $progress, now()->addMinutes(60));

        // Also log progress for debugging
        Log::channel('question_import')->info('Progress update', [
            'upload_id' => $this->upload,
            'status' => $data['status'] ?? 'unknown',
            'progress' => $data['progress'] ?? 0,
            'message' => $data['message'] ?? '',
        ]);
    }

    /**
     * Handle complete success scenario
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
            'upload_id' => $this->upload,
            'total_rows' => $stats['total_rows'],
            'successful_imports' => $stats['successful_imports'],
        ]);
    }

    /**
     * Handle partial success scenario with failed rows tracking
     */
    private function handlePartialSuccess(array $stats, array $failedRows = [], array $recoverableErrors = []): void
    {
        DB::commit(); // Commit successful imports

        $this->updateProgress([
            'status' => 'completed_with_errors',
            'message' => "Import completed with {$stats['total_errors']} errors",
            'progress' => 100,
            'processed_rows' => $stats['successful_imports'],
            'total_rows' => $stats['total_rows'],
            'errors' => $stats['errors'] ?? [],
        ]);

        $updateData = [
            'status' => QuestionUpload::STATUS_UPLOADED, // Still successful overall
            'completed_at' => now(),
            'statistics' => $stats,
            'errors' => $stats['detailed_errors'] ?? [],
            'total_rows' => $stats['total_rows'] ?? 0,
            'successful_rows' => $stats['successful_imports'] ?? 0,
            'failed_rows' => $stats['failed_imports'] ?? $stats['total_errors'] ?? 0,
            'skipped_rows' => $stats['skipped_duplicates'] ?? 0,
            'updated_rows' => $stats['updated_duplicates'] ?? 0,
            'recoverable_errors' => count($recoverableErrors),
        ];
        
        // Store failed rows data if available
        if (!empty($failedRows)) {
            $updateData['failed_rows_data'] = $failedRows;
            $updateData['can_resume'] = true;
            
            // Generate failed rows CSV file
            $this->generateFailedRowsCsv($failedRows);
        }
        
        $this->uploadRecord->update($updateData);

        Log::channel('question_import')->warning('Import completed with errors', [
            'upload_id' => $this->upload,
            'total_rows' => $stats['total_rows'],
            'successful_imports' => $stats['successful_imports'],
            'total_errors' => $stats['total_errors'],
        ]);

    }

    /**
     * Handle all duplicates scenario
     */
    private function handleAllDuplicates(array $stats): void
    {
        $this->updateProgress([
            'status' => 'completed',
            'message' => "Import completed - all {$stats['duplicate_questions']} questions were duplicates",
            'progress' => 100,
            'processed_rows' => $stats['processed_rows'],
            'total_rows' => $stats['total_rows'],
        ]);

        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_UPLOADED,
            'completed_at' => now(),
            'statistics' => $stats,
        ]);

        Log::channel('question_import')->info('Import completed - all duplicates', [
            'upload_id' => $this->upload,
            'total_rows' => $stats['total_rows'],
            'duplicate_questions' => $stats['duplicate_questions'],
        ]);
    }

    /**
     * Handle validation exceptions
     */
    private function handleValidationException(\Maatwebsite\Excel\Validators\ValidationException $e): void
    {
        $failures = $e->failures();

        $this->updateProgress([
            'status' => 'failed',
            'message' => 'Import failed due to validation errors',
            'progress' => 0,
            'errors' => array_map(function ($failure) {
                return [
                    'row' => $failure->row(),
                    'attribute' => $failure->attribute(),
                    'errors' => $failure->errors(),
                    'values' => $failure->values(),
                ];
            }, $failures),
        ]);

        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_FAILED,
            'completed_at' => now(),
            'errors' => $failures,
        ]);

        Log::channel('question_import')->error('Validation errors in import', [
            'upload_id' => $this->upload,
            'failures_count' => count($failures),
            'attempt' => $this->attempts(),
        ]);

    }

    /**
     * Handle general exceptions
     */
    private function handleGeneralException(Throwable $e): void
    {
        $this->updateProgress([
            'status' => 'failed',
            'message' => 'Import failed: '.$e->getMessage(),
            'progress' => 0,
            'errors' => [
                [
                    'type' => 'system_error',
                    'message' => $e->getMessage(),
                    'file' => $e->getFile(),
                    'line' => $e->getLine(),
                ],
            ],
        ]);

        $this->uploadRecord->update([
            'status' => QuestionUpload::STATUS_FAILED,
            'completed_at' => now(),
            'errors' => [
                'type' => get_class($e),
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ],
        ]);

        Log::channel('question_import')->error('General exception in import', [
            'upload_id' => $this->upload,
            'exception' => get_class($e),
            'message' => $e->getMessage(),
            'attempt' => $this->attempts(),
            'trace' => $e->getTraceAsString(),
        ]);

        // Only retry on specific types of errors
        if ($this->shouldRetry($e)) {
            Log::channel('question_import')->info('Job will be retried', [
                'upload_id' => $this->upload,
                'attempt' => $this->attempts(),
                'max_tries' => $this->tries,
            ]);

            return; // Let Laravel handle the retry
        }

    }

    /**
     * Determine if job should be retried based on exception type
     */
    private function shouldRetry(Throwable $e): bool
    {
        // Retry on temporary issues like network, database connection, etc.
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
     * Generate CSV file with failed rows for re-import
     */
    protected function generateFailedRowsCsv(array $failedRows): void
    {
        if (empty($failedRows)) {
            return;
        }
        
        try {
            $csvData = [];
            $headers = [];
            
            // Extract headers from first failed row
            if (!empty($failedRows[0]['data'])) {
                $headers = array_keys($failedRows[0]['data']);
                $headers[] = 'import_error';
                $headers[] = 'original_row_number';
                $csvData[] = $headers;
            }
            
            // Add failed rows
            foreach ($failedRows as $failedRow) {
                $row = [];
                foreach ($headers as $header) {
                    if ($header === 'import_error') {
                        $row[] = is_array($failedRow['error']) 
                            ? json_encode($failedRow['error']) 
                            : ($failedRow['error'] ?? 'Unknown error');
                    } elseif ($header === 'original_row_number') {
                        $row[] = $failedRow['row_number'] ?? '';
                    } else {
                        $row[] = $failedRow['data'][$header] ?? '';
                    }
                }
                $csvData[] = $row;
            }
            
            // Create CSV content
            $csvContent = '';
            foreach ($csvData as $row) {
                $fp = fopen('php://temp', 'r+');
                fputcsv($fp, $row);
                rewind($fp);
                $csv = stream_get_contents($fp);
                fclose($fp);
                $csvContent .= $csv;
            }
            
            $fileName = "failed_rows_{$this->upload}_" . now()->format('YmdHis') . '.csv';
            $filePath = "question/error_reports/{$fileName}";
            
            Storage::put($filePath, $csvContent);
            
            // Update upload record with failed rows file
            $this->uploadRecord->update([
                'failed_rows_file' => $fileName,
            ]);
            
            Log::channel('question_import')->info('Failed rows CSV created', [
                'upload_id' => $this->upload,
                'file_path' => $filePath,
                'rows' => count($failedRows),
            ]);
            
        } catch (Throwable $e) {
            Log::channel('question_import')->error('Failed to create failed rows CSV', [
                'upload_id' => $this->upload,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Handle a job failure.
     *
     * @param  Throwable  $exception
     */
    public function failed(Throwable $e): void
    {
        Log::channel('question_import')->error('Job failed permanently', [
            'upload_id' => $this->upload,
            'exception' => get_class($e),
            'message' => $e->getMessage(),
            'attempts' => $this->attempts(),
        ]);

        $this->updateProgress([
            'status' => 'failed',
            'message' => 'Import failed permanently after '.$this->attempts().' attempts',
            'progress' => 0,
            'errors' => [
                [
                    'type' => 'job_failed',
                    'message' => $e->getMessage(),
                    'attempts' => $this->attempts(),
                ],
            ],
        ]);

        $this->uploadRecord?->update([
            'status' => QuestionUpload::STATUS_FAILED,
            'completed_at' => now(),
            'errors' => [
                'type' => 'job_failed',
                'message' => $e->getMessage(),
                'attempts' => $this->attempts(),
                'trace' => $e->getTraceAsString(),
            ],
        ]);

    }
}
