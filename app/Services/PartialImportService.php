<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\QuestionUpload;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Maatwebsite\Excel\Facades\Excel;
use Exception;
use Throwable;

class PartialImportService
{
    protected $uploadId;
    protected $uploadRecord;
    protected $importOptions;
    protected $failedRows = [];
    protected $successfulRows = [];
    protected $skippedRows = [];
    protected $currentBatch = [];
    protected $batchSize = 50;
    protected $useSavepoints = true;
    protected $currentSavepoint = null;
    protected $savepointCounter = 0;
    
    // Statistics tracking
    protected $stats = [
        'total_rows' => 0,
        'processed_rows' => 0,
        'successful_rows' => 0,
        'failed_rows' => 0,
        'skipped_rows' => 0,
        'duplicate_rows' => 0,
        'updated_rows' => 0,
        'batch_failures' => 0,
        'recoverable_errors' => 0,
        'processing_time' => 0,
    ];

    /**
     * Import options configuration
     */
    protected $defaultOptions = [
        'duplicate_handling' => 'skip', // Options: skip, update, fail
        'continue_on_error' => true,
        'batch_size' => 50,
        'use_savepoints' => true,
        'validate_before_import' => true,
        'create_error_report' => true,
        'max_errors_before_abort' => 100,
        'enable_resume' => true,
        'error_correction_enabled' => true,
        'auto_fix_common_errors' => true,
    ];

    public function __construct($uploadId, array $options = [])
    {
        $this->uploadId = $uploadId;
        $this->uploadRecord = QuestionUpload::find($uploadId);
        $this->importOptions = array_merge($this->defaultOptions, $options);
        $this->batchSize = $this->importOptions['batch_size'];
        $this->useSavepoints = $this->importOptions['use_savepoints'];
    }

    /**
     * Process import with partial import support
     */
    public function processImport($filePath, $importer)
    {
        $startTime = microtime(true);
        
        try {
            Log::channel('question_import')->info('Starting partial import', [
                'upload_id' => $this->uploadId,
                'options' => $this->importOptions,
            ]);

            // Check if this is a resume operation
            if ($this->importOptions['enable_resume'] && $this->canResume()) {
                return $this->resumeImport($filePath, $importer);
            }

            // Start fresh import
            $this->initializeImport();
            
            // Process rows with error handling
            $result = $this->processRowsWithRecovery($filePath, $importer);
            
            // Generate error report if needed
            if ($this->importOptions['create_error_report'] && !empty($this->failedRows)) {
                $this->generateErrorReport();
            }
            
            // Update final statistics
            $this->stats['processing_time'] = microtime(true) - $startTime;
            $this->updateUploadRecord('completed');
            
            return $result;
            
        } catch (Throwable $e) {
            $this->handleImportFailure($e);
            throw $e;
        }
    }

    /**
     * Process rows with recovery mechanism
     */
    protected function processRowsWithRecovery($filePath, $importer)
    {
        $rowNumber = 0;
        $consecutiveErrors = 0;
        
        try {
            // Read file and process row by row
            $data = Excel::toArray($importer, $filePath)[0] ?? [];
            $headers = array_shift($data); // Remove headers
            
            $this->stats['total_rows'] = count($data);
            
            foreach ($data as $index => $row) {
                $rowNumber = $index + 2; // Account for header and 1-based indexing
                
                // Create associative array with headers
                $rowData = array_combine($headers, $row);
                
                try {
                    // Start savepoint if enabled
                    if ($this->useSavepoints) {
                        $this->createSavepoint();
                    }
                    
                    // Process single row
                    $result = $this->processSingleRow($rowData, $rowNumber, $importer);
                    
                    if ($result['success']) {
                        $this->successfulRows[] = $result;
                        $this->stats['successful_rows']++;
                        $consecutiveErrors = 0;
                        
                        // Release savepoint on success
                        if ($this->useSavepoints) {
                            $this->releaseSavepoint();
                        }
                    } else {
                        $this->handleRowFailure($rowData, $rowNumber, $result['error']);
                        $consecutiveErrors++;
                        
                        // Rollback to savepoint if enabled
                        if ($this->useSavepoints) {
                            $this->rollbackToSavepoint();
                        }
                    }
                    
                } catch (Throwable $e) {
                    $this->handleRowException($rowData, $rowNumber, $e);
                    $consecutiveErrors++;
                    
                    // Rollback to savepoint if enabled
                    if ($this->useSavepoints) {
                        $this->rollbackToSavepoint();
                    }
                    
                    // Check if we should abort
                    if (!$this->shouldContinue($consecutiveErrors)) {
                        throw new Exception("Too many consecutive errors. Aborting import.");
                    }
                }
                
                $this->stats['processed_rows']++;
                
                // Process batch if needed
                if ($this->stats['processed_rows'] % $this->batchSize === 0) {
                    $this->processBatch();
                }
                
                // Update progress
                $this->updateProgress();
            }
            
            // Process any remaining batch
            $this->processBatch();
            
        } catch (Throwable $e) {
            Log::channel('question_import')->error('Error in row processing', [
                'upload_id' => $this->uploadId,
                'row_number' => $rowNumber,
                'error' => $e->getMessage(),
            ]);
            
            if (!$this->importOptions['continue_on_error']) {
                throw $e;
            }
        }
        
        return [
            'stats' => $this->stats,
            'failed_rows' => $this->failedRows,
            'successful_rows' => count($this->successfulRows),
            'skipped_rows' => $this->skippedRows,
        ];
    }

    /**
     * Process a single row with validation and error handling
     */
    protected function processSingleRow($rowData, $rowNumber, $importer)
    {
        try {
            // Auto-fix common errors if enabled
            if ($this->importOptions['auto_fix_common_errors']) {
                $rowData = $this->autoFixCommonErrors($rowData);
            }
            
            // Validate row if enabled
            if ($this->importOptions['validate_before_import']) {
                $validation = $this->validateRow($rowData, $rowNumber);
                if (!$validation['valid']) {
                    return [
                        'success' => false,
                        'error' => $validation['errors'],
                        'recoverable' => $validation['recoverable'] ?? false,
                    ];
                }
            }
            
            // Check for duplicates
            $duplicateCheck = $this->checkDuplicate($rowData);
            if ($duplicateCheck['is_duplicate']) {
                return $this->handleDuplicate($rowData, $rowNumber, $duplicateCheck);
            }
            
            // Process the row through the importer
            $importer->insertTheQuestion($rowData, $rowNumber);
            
            return [
                'success' => true,
                'row_number' => $rowNumber,
                'data' => $rowData,
            ];
            
        } catch (Throwable $e) {
            return [
                'success' => false,
                'error' => $e->getMessage(),
                'exception' => get_class($e),
                'recoverable' => $this->isRecoverableError($e),
            ];
        }
    }

    /**
     * Auto-fix common errors in row data
     */
    protected function autoFixCommonErrors($rowData)
    {
        // Trim whitespace
        foreach ($rowData as $key => $value) {
            if (is_string($value)) {
                $rowData[$key] = trim($value);
            }
        }
        
        // Fix common typos in Yes/No fields
        if (isset($rowData['answer_case_sensitive'])) {
            $value = strtolower($rowData['answer_case_sensitive']);
            if (in_array($value, ['y', 'yes', '1', 'true'])) {
                $rowData['answer_case_sensitive'] = 'Yes';
            } elseif (in_array($value, ['n', 'no', '0', 'false'])) {
                $rowData['answer_case_sensitive'] = 'No';
            }
        }
        
        // Ensure numeric values for option_is_correct
        if (isset($rowData['option_is_correct'])) {
            $rowData['option_is_correct'] = preg_replace('/[^0-9,]/', '', $rowData['option_is_correct']);
        }
        
        // Remove quotes if present
        foreach ($rowData as $key => $value) {
            if (is_string($value) && strlen($value) > 1) {
                if ((str_starts_with($value, '"') && str_ends_with($value, '"')) ||
                    (str_starts_with($value, "'") && str_ends_with($value, "'"))) {
                    $rowData[$key] = substr($value, 1, -1);
                }
            }
        }
        
        return $rowData;
    }

    /**
     * Validate row data before import
     */
    protected function validateRow($rowData, $rowNumber)
    {
        $errors = [];
        $recoverable = true;
        
        // Check required fields
        $requiredFields = ['type', 'subject', 'question', 'tags'];
        foreach ($requiredFields as $field) {
            if (empty($rowData[$field])) {
                $errors[] = "Required field '{$field}' is missing";
                $recoverable = false;
            }
        }
        
        // Type-specific validation
        if (isset($rowData['type'])) {
            if ($rowData['type'] === 'MCQ') {
                if (empty($rowData['option_1']) || empty($rowData['option_2']) || 
                    empty($rowData['option_3']) || empty($rowData['option_4'])) {
                    $errors[] = 'MCQ requires at least 4 options';
                    $recoverable = true; // This could be fixed
                }
                if (empty($rowData['option_is_correct'])) {
                    $errors[] = 'MCQ requires correct option selection';
                    $recoverable = true;
                }
            } elseif ($rowData['type'] === 'BLANKS') {
                if (empty($rowData['answer'])) {
                    $errors[] = 'Fill-in-blank requires an answer';
                    $recoverable = true;
                }
            }
        }
        
        return [
            'valid' => empty($errors),
            'errors' => $errors,
            'recoverable' => $recoverable,
        ];
    }

    /**
     * Check for duplicate questions
     */
    protected function checkDuplicate($rowData)
    {
        // Check by code if provided
        if (!empty($rowData['code'])) {
            $existing = DB::table('questions')
                ->where('code', $rowData['code'])
                ->whereNull('deleted_at')
                ->first();
                
            if ($existing) {
                return [
                    'is_duplicate' => true,
                    'existing_id' => $existing->id,
                    'match_type' => 'code',
                ];
            }
        }
        
        // Check by question content and subject
        if (!empty($rowData['question']) && !empty($rowData['subject'])) {
            $subjectId = DB::table('subjects')
                ->where('name', $rowData['subject'])
                ->value('id');
                
            if ($subjectId) {
                $existing = DB::table('questions')
                    ->where('question', $rowData['question'])
                    ->where('subject_id', $subjectId)
                    ->where('type', $rowData['type'] ?? '')
                    ->whereNull('deleted_at')
                    ->first();
                    
                if ($existing) {
                    return [
                        'is_duplicate' => true,
                        'existing_id' => $existing->id,
                        'match_type' => 'content',
                    ];
                }
            }
        }
        
        return ['is_duplicate' => false];
    }

    /**
     * Handle duplicate based on configuration
     */
    protected function handleDuplicate($rowData, $rowNumber, $duplicateInfo)
    {
        switch ($this->importOptions['duplicate_handling']) {
            case 'skip':
                $this->skippedRows[] = [
                    'row_number' => $rowNumber,
                    'reason' => 'duplicate',
                    'existing_id' => $duplicateInfo['existing_id'],
                ];
                $this->stats['skipped_rows']++;
                $this->stats['duplicate_rows']++;
                return ['success' => true, 'skipped' => true];
                
            case 'update':
                try {
                    $this->updateExistingQuestion($duplicateInfo['existing_id'], $rowData);
                    $this->stats['updated_rows']++;
                    return ['success' => true, 'updated' => true];
                } catch (Throwable $e) {
                    return [
                        'success' => false,
                        'error' => "Failed to update duplicate: " . $e->getMessage(),
                    ];
                }
                
            case 'fail':
            default:
                return [
                    'success' => false,
                    'error' => "Duplicate question found (ID: {$duplicateInfo['existing_id']})",
                ];
        }
    }

    /**
     * Update existing question with new data
     */
    protected function updateExistingQuestion($questionId, $rowData)
    {
        DB::table('questions')
            ->where('id', $questionId)
            ->update([
                'solution' => $rowData['solution'] ?? null,
                'updated_at' => now(),
            ]);
            
        // Update tags if provided
        if (!empty($rowData['tags'])) {
            DB::table('question_tags')->where('question_id', $questionId)->delete();
            
            $tags = explode(',', $rowData['tags']);
            foreach ($tags as $tag) {
                $tag = trim($tag);
                if (!empty($tag)) {
                    DB::table('question_tags')->insert([
                        'question_id' => $questionId,
                        'tag' => $tag,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        }
    }

    /**
     * Handle row failure
     */
    protected function handleRowFailure($rowData, $rowNumber, $error)
    {
        $failedRow = [
            'row_number' => $rowNumber,
            'data' => $rowData,
            'error' => $error,
            'timestamp' => now()->toISOString(),
            'recoverable' => $error['recoverable'] ?? false,
        ];
        
        $this->failedRows[] = $failedRow;
        $this->stats['failed_rows']++;
        
        if ($failedRow['recoverable']) {
            $this->stats['recoverable_errors']++;
        }
        
        Log::channel('question_import')->warning('Row import failed', [
            'upload_id' => $this->uploadId,
            'row_number' => $rowNumber,
            'error' => $error,
        ]);
    }

    /**
     * Handle row exception
     */
    protected function handleRowException($rowData, $rowNumber, Throwable $e)
    {
        $this->handleRowFailure($rowData, $rowNumber, [
            'message' => $e->getMessage(),
            'exception' => get_class($e),
            'recoverable' => $this->isRecoverableError($e),
        ]);
    }

    /**
     * Check if error is recoverable
     */
    protected function isRecoverableError(Throwable $e)
    {
        // Validation errors are usually recoverable
        if ($e instanceof \Illuminate\Validation\ValidationException) {
            return true;
        }
        
        // Duplicate key errors might be recoverable
        if ($e instanceof \Illuminate\Database\QueryException) {
            if (str_contains($e->getMessage(), 'Duplicate entry')) {
                return true;
            }
        }
        
        // Format errors might be fixable
        if (str_contains($e->getMessage(), 'format') || 
            str_contains($e->getMessage(), 'invalid') ||
            str_contains($e->getMessage(), 'required')) {
            return true;
        }
        
        return false;
    }

    /**
     * Check if we should continue processing
     */
    protected function shouldContinue($consecutiveErrors)
    {
        if (!$this->importOptions['continue_on_error']) {
            return false;
        }
        
        if ($consecutiveErrors > 10) {
            return false;
        }
        
        if ($this->stats['failed_rows'] > $this->importOptions['max_errors_before_abort']) {
            return false;
        }
        
        return true;
    }

    /**
     * Create database savepoint
     */
    protected function createSavepoint()
    {
        $this->savepointCounter++;
        $this->currentSavepoint = "import_sp_{$this->uploadId}_{$this->savepointCounter}";
        DB::statement("SAVEPOINT {$this->currentSavepoint}");
    }

    /**
     * Release database savepoint
     */
    protected function releaseSavepoint()
    {
        if ($this->currentSavepoint) {
            DB::statement("RELEASE SAVEPOINT {$this->currentSavepoint}");
            $this->currentSavepoint = null;
        }
    }

    /**
     * Rollback to savepoint
     */
    protected function rollbackToSavepoint()
    {
        if ($this->currentSavepoint) {
            DB::statement("ROLLBACK TO SAVEPOINT {$this->currentSavepoint}");
            DB::statement("RELEASE SAVEPOINT {$this->currentSavepoint}");
            $this->currentSavepoint = null;
        }
    }

    /**
     * Process batch of rows
     */
    protected function processBatch()
    {
        // This could be used for batch operations like bulk inserts
        // Currently, we process row by row for better error handling
        $this->currentBatch = [];
    }

    /**
     * Generate error report for failed rows
     */
    protected function generateErrorReport()
    {
        try {
            $reportData = [
                'upload_id' => $this->uploadId,
                'generated_at' => now()->toISOString(),
                'stats' => $this->stats,
                'failed_rows' => $this->failedRows,
                'recoverable_rows' => array_filter($this->failedRows, fn($row) => $row['recoverable'] ?? false),
            ];
            
            $fileName = "error_report_{$this->uploadId}_" . now()->format('YmdHis') . '.json';
            $filePath = "question/error_reports/{$fileName}";
            
            Storage::put($filePath, json_encode($reportData, JSON_PRETTY_PRINT));
            
            // Also create CSV for easy re-import of failed rows
            $this->createFailedRowsCsv();
            
            Log::channel('question_import')->info('Error report generated', [
                'upload_id' => $this->uploadId,
                'report_path' => $filePath,
                'failed_rows' => count($this->failedRows),
            ]);
            
            return $filePath;
            
        } catch (Throwable $e) {
            Log::channel('question_import')->error('Failed to generate error report', [
                'upload_id' => $this->uploadId,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Create CSV file with failed rows for re-import
     */
    protected function createFailedRowsCsv()
    {
        if (empty($this->failedRows)) {
            return;
        }
        
        try {
            $csvData = [];
            $headers = [];
            
            // Extract headers from first failed row
            if (!empty($this->failedRows[0]['data'])) {
                $headers = array_keys($this->failedRows[0]['data']);
                $headers[] = 'import_error'; // Add error column
                $csvData[] = $headers;
            }
            
            // Add failed rows
            foreach ($this->failedRows as $failedRow) {
                $row = [];
                foreach ($headers as $header) {
                    if ($header === 'import_error') {
                        $row[] = is_array($failedRow['error']) 
                            ? json_encode($failedRow['error']) 
                            : $failedRow['error'];
                    } else {
                        $row[] = $failedRow['data'][$header] ?? '';
                    }
                }
                $csvData[] = $row;
            }
            
            // Create CSV content
            $csvContent = '';
            foreach ($csvData as $row) {
                $csvContent .= $this->arrayToCsvLine($row) . "\n";
            }
            
            $fileName = "failed_rows_{$this->uploadId}_" . now()->format('YmdHis') . '.csv';
            $filePath = "question/error_reports/{$fileName}";
            
            Storage::put($filePath, $csvContent);
            
            // Update upload record with failed rows file
            $this->uploadRecord->update([
                'failed_rows_file' => $fileName,
            ]);
            
            Log::channel('question_import')->info('Failed rows CSV created', [
                'upload_id' => $this->uploadId,
                'file_path' => $filePath,
                'rows' => count($this->failedRows),
            ]);
            
        } catch (Throwable $e) {
            Log::channel('question_import')->error('Failed to create failed rows CSV', [
                'upload_id' => $this->uploadId,
                'error' => $e->getMessage(),
            ]);
        }
    }

    /**
     * Convert array to CSV line
     */
    protected function arrayToCsvLine($array)
    {
        $fp = fopen('php://temp', 'r+');
        fputcsv($fp, $array);
        rewind($fp);
        $csv = stream_get_contents($fp);
        fclose($fp);
        return rtrim($csv);
    }

    /**
     * Check if import can be resumed
     */
    protected function canResume()
    {
        if (!$this->uploadRecord) {
            return false;
        }
        
        $resumeData = $this->getResumeData();
        return !empty($resumeData) && $resumeData['can_resume'];
    }

    /**
     * Get resume data from storage
     */
    protected function getResumeData()
    {
        $resumeFile = "question/resume/{$this->uploadId}.json";
        
        if (!Storage::exists($resumeFile)) {
            return null;
        }
        
        try {
            $data = json_decode(Storage::get($resumeFile), true);
            
            // Check if resume data is still valid (not older than 24 hours)
            $createdAt = $data['created_at'] ?? null;
            if ($createdAt && now()->diffInHours($createdAt) > 24) {
                Storage::delete($resumeFile);
                return null;
            }
            
            return $data;
            
        } catch (Throwable $e) {
            Log::channel('question_import')->error('Failed to read resume data', [
                'upload_id' => $this->uploadId,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Resume interrupted import
     */
    protected function resumeImport($filePath, $importer)
    {
        $resumeData = $this->getResumeData();
        
        if (!$resumeData) {
            return $this->processImport($filePath, $importer);
        }
        
        Log::channel('question_import')->info('Resuming import', [
            'upload_id' => $this->uploadId,
            'last_processed_row' => $resumeData['last_processed_row'],
            'processed_rows' => $resumeData['stats']['processed_rows'],
        ]);
        
        // Restore state
        $this->stats = $resumeData['stats'];
        $this->failedRows = $resumeData['failed_rows'] ?? [];
        $this->successfulRows = $resumeData['successful_rows'] ?? [];
        $this->skippedRows = $resumeData['skipped_rows'] ?? [];
        
        // Continue from last processed row
        $startRow = $resumeData['last_processed_row'] + 1;
        
        // Process remaining rows
        return $this->processRowsWithRecovery($filePath, $importer, $startRow);
    }

    /**
     * Save resume data
     */
    protected function saveResumeData($lastProcessedRow)
    {
        $resumeData = [
            'upload_id' => $this->uploadId,
            'last_processed_row' => $lastProcessedRow,
            'stats' => $this->stats,
            'failed_rows' => $this->failedRows,
            'successful_rows' => count($this->successfulRows),
            'skipped_rows' => $this->skippedRows,
            'created_at' => now()->toISOString(),
            'can_resume' => true,
        ];
        
        $resumeFile = "question/resume/{$this->uploadId}.json";
        Storage::put($resumeFile, json_encode($resumeData, JSON_PRETTY_PRINT));
    }

    /**
     * Initialize import
     */
    protected function initializeImport()
    {
        $this->stats = [
            'total_rows' => 0,
            'processed_rows' => 0,
            'successful_rows' => 0,
            'failed_rows' => 0,
            'skipped_rows' => 0,
            'duplicate_rows' => 0,
            'updated_rows' => 0,
            'batch_failures' => 0,
            'recoverable_errors' => 0,
            'processing_time' => 0,
        ];
        
        $this->failedRows = [];
        $this->successfulRows = [];
        $this->skippedRows = [];
        
        // Clear any existing resume data
        $resumeFile = "question/resume/{$this->uploadId}.json";
        if (Storage::exists($resumeFile)) {
            Storage::delete($resumeFile);
        }
    }

    /**
     * Update progress
     */
    protected function updateProgress()
    {
        // Save resume data every 100 rows
        if ($this->stats['processed_rows'] % 100 === 0) {
            $this->saveResumeData($this->stats['processed_rows']);
        }
        
        // Update cache for real-time progress
        $progressKey = "question_upload_progress_{$this->uploadId}";
        $progressData = [
            'status' => 'processing',
            'progress' => $this->stats['total_rows'] > 0 
                ? (int)(($this->stats['processed_rows'] / $this->stats['total_rows']) * 100)
                : 0,
            'stats' => $this->stats,
            'message' => "Processing row {$this->stats['processed_rows']} of {$this->stats['total_rows']}",
            'updated_at' => now()->toISOString(),
        ];
        
        cache()->put($progressKey, $progressData, now()->addMinutes(60));
    }

    /**
     * Update upload record
     */
    protected function updateUploadRecord($status)
    {
        if (!$this->uploadRecord) {
            return;
        }
        
        $updateData = [
            'status' => $status === 'completed' 
                ? ($this->stats['failed_rows'] > 0 ? QuestionUpload::STATUS_UPLOADED : QuestionUpload::STATUS_UPLOADED)
                : QuestionUpload::STATUS_FAILED,
            'statistics' => $this->stats,
            'completed_at' => now(),
        ];
        
        if (!empty($this->failedRows)) {
            $updateData['errors'] = $this->failedRows;
        }
        
        $this->uploadRecord->update($updateData);
    }

    /**
     * Handle import failure
     */
    protected function handleImportFailure(Throwable $e)
    {
        Log::channel('question_import')->error('Import failed', [
            'upload_id' => $this->uploadId,
            'error' => $e->getMessage(),
            'stats' => $this->stats,
        ]);
        
        // Save current state for potential resume
        if ($this->importOptions['enable_resume']) {
            $this->saveResumeData($this->stats['processed_rows']);
        }
        
        // Generate error report
        if ($this->importOptions['create_error_report']) {
            $this->generateErrorReport();
        }
        
        $this->updateUploadRecord('failed');
    }
}