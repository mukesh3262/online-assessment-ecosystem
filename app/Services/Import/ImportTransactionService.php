<?php

declare(strict_types=1);

namespace App\Services\Import;

use App\Models\Question;
use App\Models\QuestionUpload;
use App\Services\Database\TransactionManager;
use Closure;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Import Transaction Service
 * 
 * Manages complex import transactions with:
 * - Partial rollback capabilities
 * - Batch processing with savepoints
 * - Error recovery strategies
 * - Import state management
 */
class ImportTransactionService
{
    private TransactionManager $transactionManager;
    private array $importState = [];
    private array $rollbackHandlers = [];
    private int $batchSize = 100;
    private bool $allowPartialImport = true;

    public function __construct(?TransactionManager $transactionManager = null)
    {
        $this->transactionManager = $transactionManager ?? new TransactionManager();
    }

    /**
     * Execute an import with transaction management
     *
     * @param QuestionUpload $upload The upload record
     * @param Closure $importCallback The import logic callback
     * @param array $options Import options
     * @return array Import results
     */
    public function executeImport(QuestionUpload $upload, Closure $importCallback, array $options = []): array
    {
        $this->initializeImportState($upload, $options);

        try {
            Log::info('Starting managed import transaction', [
                'upload_id' => $upload->id,
                'allow_partial' => $this->allowPartialImport,
                'batch_size' => $this->batchSize
            ]);

            $result = $this->transactionManager->transaction(function () use ($upload, $importCallback) {
                // Set transaction isolation level for better concurrency
                DB::statement("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");
                
                // Execute the import callback with error handling
                $importResult = $this->executeWithErrorHandling($importCallback, $upload);
                
                // Validate the import result
                $this->validateImportResult($importResult);
                
                return $importResult;
            }, 3); // Retry up to 3 times on deadlock

            $this->finalizeImportState($upload, true, $result);
            return $result;

        } catch (Throwable $e) {
            Log::error('Import transaction failed', [
                'upload_id' => $upload->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            $this->handleImportFailure($upload, $e);
            throw $e;
        }
    }

    /**
     * Process a batch of import rows with savepoint protection
     *
     * @param array $rows The rows to import
     * @param Closure $rowProcessor The row processing callback
     * @return array Batch results
     */
    public function processBatch(array $rows, Closure $rowProcessor): array
    {
        $results = [
            'successful' => [],
            'failed' => [],
            'warnings' => []
        ];

        if (!$this->transactionManager->inTransaction()) {
            throw new Exception('Batch processing must be executed within a transaction');
        }

        foreach (array_chunk($rows, $this->batchSize) as $chunk) {
            $chunkResult = $this->processChunkWithSavepoint($chunk, $rowProcessor);
            
            $results['successful'] = array_merge($results['successful'], $chunkResult['successful']);
            $results['failed'] = array_merge($results['failed'], $chunkResult['failed']);
            $results['warnings'] = array_merge($results['warnings'], $chunkResult['warnings']);
            
            // Check if we should stop on errors
            if (!$this->allowPartialImport && !empty($results['failed'])) {
                throw new Exception('Batch processing failed with errors and partial import is disabled');
            }
        }

        return $results;
    }

    /**
     * Process a chunk of rows with savepoint protection
     *
     * @param array $chunk
     * @param Closure $rowProcessor
     * @return array
     */
    private function processChunkWithSavepoint(array $chunk, Closure $rowProcessor): array
    {
        $results = [
            'successful' => [],
            'failed' => [],
            'warnings' => []
        ];

        foreach ($chunk as $index => $row) {
            $rowNumber = $row['row_number'] ?? $index;
            
            // Use partial transaction for each row
            $result = $this->transactionManager->partial(function () use ($row, $rowProcessor, $rowNumber) {
                return $rowProcessor($row, $rowNumber);
            }, false); // Don't throw on error

            if ($result === null) {
                // Row failed, record the failure
                $results['failed'][] = [
                    'row_number' => $rowNumber,
                    'data' => $row,
                    'error' => 'Row processing failed and was rolled back'
                ];
                
                Log::warning('Row import failed and rolled back', [
                    'row_number' => $rowNumber,
                    'row_data' => array_slice($row, 0, 5) // Log first 5 fields
                ]);
            } else {
                // Row succeeded
                $results['successful'][] = [
                    'row_number' => $rowNumber,
                    'result' => $result
                ];
                
                // Check for warnings in the result
                if (isset($result['warnings']) && !empty($result['warnings'])) {
                    $results['warnings'] = array_merge($results['warnings'], $result['warnings']);
                }
            }

            // Update import state periodically
            if (($rowNumber % 10) === 0) {
                $this->updateImportState([
                    'processed_rows' => $rowNumber,
                    'successful_count' => count($results['successful']),
                    'failed_count' => count($results['failed'])
                ]);
            }
        }

        return $results;
    }

    /**
     * Execute callback with comprehensive error handling
     *
     * @param Closure $callback
     * @param QuestionUpload $upload
     * @return mixed
     */
    private function executeWithErrorHandling(Closure $callback, QuestionUpload $upload)
    {
        try {
            return $callback($this, $upload);
        } catch (Throwable $e) {
            // Log the error with context
            Log::error('Import execution error', [
                'upload_id' => $upload->id,
                'error_type' => get_class($e),
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine()
            ]);

            // Check if error is recoverable
            if ($this->isRecoverableError($e)) {
                Log::info('Attempting to recover from error', [
                    'upload_id' => $upload->id,
                    'error_type' => get_class($e)
                ]);

                // Attempt recovery
                return $this->attemptErrorRecovery($callback, $upload, $e);
            }

            throw $e;
        }
    }

    /**
     * Check if an error is recoverable
     *
     * @param Throwable $e
     * @return bool
     */
    private function isRecoverableError(Throwable $e): bool
    {
        $recoverableErrors = [
            \Illuminate\Database\QueryException::class,
            \PDOException::class,
        ];

        foreach ($recoverableErrors as $errorClass) {
            if ($e instanceof $errorClass) {
                // Check for specific error codes
                $code = method_exists($e, 'getCode') ? $e->getCode() : 0;
                
                // Recoverable MySQL error codes
                $recoverableCodes = [
                    1062, // Duplicate entry
                    1452, // Foreign key constraint fails
                    1264, // Out of range value
                ];

                return in_array($code, $recoverableCodes);
            }
        }

        return false;
    }

    /**
     * Attempt to recover from an error
     *
     * @param Closure $callback
     * @param QuestionUpload $upload
     * @param Throwable $originalError
     * @return mixed
     */
    private function attemptErrorRecovery(Closure $callback, QuestionUpload $upload, Throwable $originalError)
    {
        // Handle specific error types
        if (strpos($originalError->getMessage(), 'Duplicate entry') !== false) {
            Log::info('Handling duplicate entry error', ['upload_id' => $upload->id]);
            
            // Set flag to skip duplicates
            $this->importState['skip_duplicates'] = true;
            
            // Retry the import with duplicate handling
            return $callback($this, $upload);
        }

        if (strpos($originalError->getMessage(), 'foreign key constraint') !== false) {
            Log::warning('Foreign key constraint violation, cannot recover', [
                'upload_id' => $upload->id,
                'error' => $originalError->getMessage()
            ]);
            
            throw new Exception(
                'Import failed due to foreign key constraint. Please ensure all referenced data exists.',
                0,
                $originalError
            );
        }

        // If we can't recover, throw the original error
        throw $originalError;
    }

    /**
     * Validate import result
     *
     * @param mixed $result
     * @return void
     * @throws Exception
     */
    private function validateImportResult($result): void
    {
        if (!is_array($result)) {
            throw new Exception('Import result must be an array');
        }

        $requiredKeys = ['successful_imports', 'total_rows', 'errors'];
        foreach ($requiredKeys as $key) {
            if (!isset($result[$key])) {
                throw new Exception("Import result missing required key: {$key}");
            }
        }

        // Validate data types
        if (!is_numeric($result['successful_imports']) || !is_numeric($result['total_rows'])) {
            throw new Exception('Import counts must be numeric');
        }

        if (!is_array($result['errors'])) {
            throw new Exception('Import errors must be an array');
        }

        // Check for critical failures
        if ($result['successful_imports'] === 0 && $result['total_rows'] > 0) {
            if (!$this->allowPartialImport) {
                throw new Exception('No rows were successfully imported');
            }
        }
    }

    /**
     * Initialize import state
     *
     * @param QuestionUpload $upload
     * @param array $options
     * @return void
     */
    private function initializeImportState(QuestionUpload $upload, array $options): void
    {
        $this->importState = [
            'upload_id' => $upload->id,
            'started_at' => now(),
            'processed_rows' => 0,
            'successful_count' => 0,
            'failed_count' => 0,
            'skip_duplicates' => $options['skip_duplicates'] ?? false,
            'options' => $options
        ];

        $this->batchSize = $options['batch_size'] ?? 100;
        $this->allowPartialImport = $options['allow_partial'] ?? true;

        Log::info('Initialized import state', $this->importState);
    }

    /**
     * Update import state
     *
     * @param array $updates
     * @return void
     */
    private function updateImportState(array $updates): void
    {
        $this->importState = array_merge($this->importState, $updates);
        $this->importState['updated_at'] = now();
    }

    /**
     * Finalize import state
     *
     * @param QuestionUpload $upload
     * @param bool $success
     * @param array|null $result
     * @return void
     */
    private function finalizeImportState(QuestionUpload $upload, bool $success, ?array $result): void
    {
        $this->importState['completed_at'] = now();
        $this->importState['success'] = $success;
        $this->importState['result'] = $result;

        $duration = $this->importState['completed_at']->diffInSeconds($this->importState['started_at']);
        
        Log::info('Import transaction completed', [
            'upload_id' => $upload->id,
            'success' => $success,
            'duration_seconds' => $duration,
            'processed_rows' => $this->importState['processed_rows'],
            'successful_count' => $this->importState['successful_count'],
            'failed_count' => $this->importState['failed_count']
        ]);
    }

    /**
     * Handle import failure
     *
     * @param QuestionUpload $upload
     * @param Throwable $e
     * @return void
     */
    private function handleImportFailure(QuestionUpload $upload, Throwable $e): void
    {
        $this->finalizeImportState($upload, false, null);

        // Execute rollback handlers
        foreach ($this->rollbackHandlers as $handler) {
            try {
                $handler($upload, $e, $this->importState);
            } catch (Throwable $handlerError) {
                Log::error('Rollback handler failed', [
                    'upload_id' => $upload->id,
                    'handler_error' => $handlerError->getMessage()
                ]);
            }
        }

        // Clean up any partial data if needed
        $this->cleanupPartialImport($upload);
    }

    /**
     * Clean up partial import data
     *
     * @param QuestionUpload $upload
     * @return void
     */
    private function cleanupPartialImport(QuestionUpload $upload): void
    {
        try {
            // This runs outside the transaction, so be careful
            if (isset($this->importState['created_question_ids']) && !empty($this->importState['created_question_ids'])) {
                Log::info('Cleaning up partial import data', [
                    'upload_id' => $upload->id,
                    'questions_to_clean' => count($this->importState['created_question_ids'])
                ]);

                // Soft delete questions created during failed import
                Question::whereIn('id', $this->importState['created_question_ids'])
                    ->where('created_at', '>=', $this->importState['started_at'])
                    ->delete();
            }
        } catch (Throwable $e) {
            Log::error('Failed to clean up partial import', [
                'upload_id' => $upload->id,
                'error' => $e->getMessage()
            ]);
        }
    }

    /**
     * Register a rollback handler
     *
     * @param Closure $handler
     * @return self
     */
    public function onRollback(Closure $handler): self
    {
        $this->rollbackHandlers[] = $handler;
        return $this;
    }

    /**
     * Get current import state
     *
     * @return array
     */
    public function getImportState(): array
    {
        return $this->importState;
    }

    /**
     * Set batch size
     *
     * @param int $size
     * @return self
     */
    public function setBatchSize(int $size): self
    {
        $this->batchSize = $size;
        return $this;
    }

    /**
     * Set whether to allow partial imports
     *
     * @param bool $allow
     * @return self
     */
    public function setAllowPartialImport(bool $allow): self
    {
        $this->allowPartialImport = $allow;
        return $this;
    }
}