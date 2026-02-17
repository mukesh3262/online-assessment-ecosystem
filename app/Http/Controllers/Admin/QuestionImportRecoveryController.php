<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Imports\QuestionsPartialImport;
use App\Models\QuestionUpload;
use App\Services\PartialImportService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Facades\Excel;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class QuestionImportRecoveryController extends Controller
{
    /**
     * Export failed rows as CSV for correction
     */
    public function exportFailedRows(QuestionUpload $upload): BinaryFileResponse
    {
        $this->authorize('question upload view');
        
        try {
            // Check if failed rows file exists
            if ($upload->failed_rows_file) {
                $filePath = "question/error_reports/{$upload->failed_rows_file}";
                
                if (Storage::exists($filePath)) {
                    return Storage::download($filePath, "failed_rows_{$upload->id}.csv");
                }
            }
            
            // Generate failed rows CSV if not exists
            $csvContent = $this->generateFailedRowsCsv($upload);
            
            if (!$csvContent) {
                return response()->json([
                    'error' => 'No failed rows to export',
                ], 404);
            }
            
            $fileName = "failed_rows_{$upload->id}_" . now()->format('YmdHis') . '.csv';
            $filePath = "question/error_reports/{$fileName}";
            
            Storage::put($filePath, $csvContent);
            
            // Update upload record
            $upload->update(['failed_rows_file' => $fileName]);
            
            return Storage::download($filePath, $fileName);
            
        } catch (Throwable $e) {
            Log::error('Failed to export failed rows', [
                'upload_id' => $upload->id,
                'error' => $e->getMessage(),
            ]);
            
            return response()->json([
                'error' => 'Failed to export failed rows: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Generate CSV content from failed rows data
     */
    protected function generateFailedRowsCsv(QuestionUpload $upload): ?string
    {
        $failedRows = $upload->failed_rows_data ?? [];
        
        if (empty($failedRows)) {
            // Try to get from errors field
            $errors = $upload->errors ?? [];
            if (empty($errors)) {
                return null;
            }
            
            // Convert errors to failed rows format
            $failedRows = array_map(function ($error) {
                return [
                    'row_number' => $error['row'] ?? $error['row_number'] ?? 0,
                    'data' => $error['values'] ?? [],
                    'error' => is_array($error['errors']) ? implode('; ', $error['errors']) : ($error['message'] ?? 'Unknown error'),
                ];
            }, $errors);
        }
        
        if (empty($failedRows)) {
            return null;
        }
        
        // Build CSV content
        $csvData = [];
        
        // Extract headers from first failed row
        $headers = [];
        if (!empty($failedRows[0]['data'])) {
            $headers = array_keys($failedRows[0]['data']);
        }
        
        // Add error columns
        $headers[] = 'import_error';
        $headers[] = 'original_row_number';
        $headers[] = 'error_recoverable';
        
        $csvData[] = $headers;
        
        // Add failed rows
        foreach ($failedRows as $failedRow) {
            $row = [];
            foreach ($headers as $header) {
                if ($header === 'import_error') {
                    $row[] = $failedRow['error'] ?? 'Unknown error';
                } elseif ($header === 'original_row_number') {
                    $row[] = $failedRow['row_number'] ?? '';
                } elseif ($header === 'error_recoverable') {
                    $row[] = $failedRow['recoverable'] ?? false ? 'Yes' : 'No';
                } else {
                    $row[] = $failedRow['data'][$header] ?? '';
                }
            }
            $csvData[] = $row;
        }
        
        // Convert to CSV string
        $csvContent = '';
        foreach ($csvData as $row) {
            $csvContent .= $this->arrayToCsvLine($row) . "\n";
        }
        
        return $csvContent;
    }
    
    /**
     * Convert array to CSV line
     */
    protected function arrayToCsvLine($array): string
    {
        $fp = fopen('php://temp', 'r+');
        fputcsv($fp, $array);
        rewind($fp);
        $csv = stream_get_contents($fp);
        fclose($fp);
        return rtrim($csv);
    }
    
    /**
     * Retry import with failed rows (after correction)
     */
    public function retryFailedRows(Request $request, QuestionUpload $upload)
    {
        $this->authorize('question upload add');
        
        try {
            $request->validate([
                'file' => 'required|file|mimes:csv,xlsx,xls|max:10240',
                'options' => 'nullable|array',
            ]);
            
            // Save uploaded file
            $file = $request->file('file');
            $fileName = 'retry_' . uniqid() . '.' . $file->getClientOriginalExtension();
            $filePath = "question/uploads/{$fileName}";
            Storage::put($filePath, $file->getContent());
            
            // Prepare import options
            $options = array_merge([
                'duplicate_handling' => 'skip',
                'continue_on_error' => true,
                'auto_fix_errors' => true,
                'is_retry' => true,
                'parent_upload_id' => $upload->id,
            ], $request->input('options', []));
            
            // Create new upload record for retry
            $retryUpload = QuestionUpload::create([
                'name' => "Retry: {$upload->name}",
                'file' => $fileName,
                'uploaded_by_id' => auth()->id(),
                'status' => QuestionUpload::STATUS_IN_QUEUE,
                'import_options' => $options,
                'duplicate_handling' => $options['duplicate_handling'],
                'continue_on_error' => $options['continue_on_error'],
            ]);
            
            // Process import with partial import service
            $progressKey = "question_upload_progress_{$retryUpload->id}";
            $importer = new QuestionsPartialImport($retryUpload->id, $progressKey, $options);
            
            // Get temp file path
            $tempPath = Storage::path($filePath);
            
            // Import with error handling
            try {
                Excel::import($importer, $tempPath);
                
                $stats = $importer->getImportStats();
                
                // Update retry upload with results
                $retryUpload->update([
                    'status' => $stats['failed_imports'] > 0 
                        ? QuestionUpload::STATUS_UPLOADED 
                        : QuestionUpload::STATUS_UPLOADED,
                    'statistics' => $stats,
                    'total_rows' => $stats['total_rows'],
                    'successful_rows' => $stats['successful_imports'],
                    'failed_rows' => $stats['failed_imports'],
                    'skipped_rows' => $stats['skipped_duplicates'],
                    'updated_rows' => $stats['updated_duplicates'],
                    'recoverable_errors' => $stats['recoverable_errors'],
                    'completed_at' => now(),
                ]);
                
                // If there are new failures, save them
                if ($stats['failed_imports'] > 0) {
                    $failedRows = $importer->getFailedRows();
                    $retryUpload->update([
                        'failed_rows_data' => $failedRows,
                        'errors' => $stats['detailed_errors'] ?? [],
                    ]);
                }
                
                return response()->json([
                    'success' => true,
                    'message' => "Retry completed: {$stats['successful_imports']} imported, {$stats['failed_imports']} failed",
                    'upload_id' => $retryUpload->id,
                    'stats' => $stats,
                ]);
                
            } catch (Throwable $e) {
                $retryUpload->update([
                    'status' => QuestionUpload::STATUS_FAILED,
                    'errors' => [
                        'message' => $e->getMessage(),
                        'trace' => $e->getTraceAsString(),
                    ],
                    'completed_at' => now(),
                ]);
                
                throw $e;
            }
            
        } catch (Throwable $e) {
            Log::error('Failed to retry failed rows', [
                'upload_id' => $upload->id,
                'error' => $e->getMessage(),
            ]);
            
            return response()->json([
                'error' => 'Failed to retry import: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Get error correction suggestions for failed rows
     */
    public function getErrorCorrections(QuestionUpload $upload)
    {
        $this->authorize('question upload view');
        
        try {
            $failedRows = $upload->failed_rows_data ?? [];
            $corrections = [];
            
            foreach ($failedRows as $index => $failedRow) {
                if (!($failedRow['recoverable'] ?? false)) {
                    continue;
                }
                
                $suggestion = $this->generateCorrectionSuggestion(
                    $failedRow['data'] ?? [],
                    $failedRow['error'] ?? ''
                );
                
                if ($suggestion) {
                    $corrections[] = [
                        'row_number' => $failedRow['row_number'] ?? $index,
                        'original_data' => $failedRow['data'] ?? [],
                        'error' => $failedRow['error'] ?? '',
                        'suggestion' => $suggestion,
                    ];
                }
            }
            
            return response()->json([
                'corrections' => $corrections,
                'total_recoverable' => count($corrections),
            ]);
            
        } catch (Throwable $e) {
            Log::error('Failed to generate error corrections', [
                'upload_id' => $upload->id,
                'error' => $e->getMessage(),
            ]);
            
            return response()->json([
                'error' => 'Failed to generate corrections: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Generate correction suggestion for a failed row
     */
    protected function generateCorrectionSuggestion($data, $error)
    {
        $suggestion = [];
        $errorLower = strtolower($error);
        
        // Subject not found
        if (str_contains($errorLower, 'subject') && str_contains($errorLower, 'not found')) {
            $suggestion['subject'] = [
                'issue' => 'Subject not found in database',
                'current_value' => $data['subject'] ?? '',
                'suggestions' => $this->findSimilarSubjects($data['subject'] ?? ''),
                'action' => 'Replace with valid subject name',
            ];
        }
        
        // Missing required fields
        if (str_contains($errorLower, 'required')) {
            foreach (['type', 'subject', 'question', 'tags'] as $field) {
                if (str_contains($errorLower, $field) || empty($data[$field] ?? '')) {
                    $suggestion[$field] = [
                        'issue' => 'Required field is missing',
                        'current_value' => $data[$field] ?? '',
                        'action' => 'Provide a value for this field',
                    ];
                }
            }
        }
        
        // Invalid type
        if (str_contains($errorLower, 'type') && (str_contains($errorLower, 'invalid') || str_contains($errorLower, 'must be'))) {
            $suggestion['type'] = [
                'issue' => 'Invalid question type',
                'current_value' => $data['type'] ?? '',
                'valid_values' => ['MCQ', 'BLANKS'],
                'action' => 'Use MCQ or BLANKS',
            ];
        }
        
        // MCQ missing options
        if ($data['type'] ?? '' === 'MCQ') {
            for ($i = 1; $i <= 4; $i++) {
                if (empty($data["option_$i"] ?? '')) {
                    $suggestion["option_$i"] = [
                        'issue' => 'MCQ requires at least 4 options',
                        'current_value' => '',
                        'action' => 'Provide option text',
                    ];
                }
            }
            
            if (empty($data['option_is_correct'] ?? '')) {
                $suggestion['option_is_correct'] = [
                    'issue' => 'No correct option specified',
                    'current_value' => '',
                    'action' => 'Specify correct option number(s) (1-5)',
                ];
            }
        }
        
        // Fill in blanks missing answer
        if ($data['type'] ?? '' === 'BLANKS' && empty($data['answer'] ?? '')) {
            $suggestion['answer'] = [
                'issue' => 'Fill-in-blank requires an answer',
                'current_value' => '',
                'action' => 'Provide the correct answer',
            ];
        }
        
        // Yes/No format issues
        if (isset($data['answer_case_sensitive'])) {
            $value = $data['answer_case_sensitive'];
            if (!in_array($value, ['Yes', 'No'])) {
                $suggestion['answer_case_sensitive'] = [
                    'issue' => 'Invalid Yes/No value',
                    'current_value' => $value,
                    'corrected_value' => $this->normalizeYesNo($value),
                    'action' => 'Use "Yes" or "No"',
                ];
            }
        }
        
        // Duplicate code
        if (str_contains($errorLower, 'duplicate') && str_contains($errorLower, 'code')) {
            $suggestion['code'] = [
                'issue' => 'Duplicate question code',
                'current_value' => $data['code'] ?? '',
                'action' => 'Leave empty for auto-generation or provide unique code',
                'recommended' => '',
            ];
        }
        
        return empty($suggestion) ? null : $suggestion;
    }
    
    /**
     * Find similar subjects for correction suggestions
     */
    protected function findSimilarSubjects($input)
    {
        if (empty($input)) {
            return [];
        }
        
        $subjects = \App\Models\Subject::pluck('name')->toArray();
        $suggestions = [];
        
        foreach ($subjects as $subject) {
            $similarity = similar_text(strtolower($input), strtolower($subject), $percent);
            if ($percent > 70) {
                $suggestions[] = [
                    'name' => $subject,
                    'similarity' => round($percent, 2),
                ];
            }
        }
        
        // Sort by similarity
        usort($suggestions, fn($a, $b) => $b['similarity'] <=> $a['similarity']);
        
        return array_slice($suggestions, 0, 3);
    }
    
    /**
     * Normalize Yes/No values
     */
    protected function normalizeYesNo($value)
    {
        $value = strtolower(trim($value));
        
        if (in_array($value, ['yes', 'y', '1', 'true', 'on'])) {
            return 'Yes';
        }
        
        if (in_array($value, ['no', 'n', '0', 'false', 'off'])) {
            return 'No';
        }
        
        return null;
    }
    
    /**
     * Apply error corrections and re-import
     */
    public function applyCorrections(Request $request, QuestionUpload $upload)
    {
        $this->authorize('question upload add');
        
        try {
            $request->validate([
                'corrections' => 'required|array',
                'corrections.*.row_number' => 'required|integer',
                'corrections.*.corrected_data' => 'required|array',
            ]);
            
            $corrections = $request->input('corrections');
            $progressKey = "question_upload_progress_corrections_{$upload->id}";
            
            // Create importer with auto-fix enabled
            $options = [
                'duplicate_handling' => 'skip',
                'continue_on_error' => true,
                'auto_fix_errors' => true,
            ];
            
            $importer = new QuestionsPartialImport($upload->id, $progressKey, $options);
            
            $results = [];
            $successCount = 0;
            $failCount = 0;
            
            foreach ($corrections as $correction) {
                try {
                    $rowNumber = $correction['row_number'];
                    $correctedData = $correction['corrected_data'];
                    
                    // Process single question with corrected data
                    $result = $importer->processQuestion($correctedData, $rowNumber);
                    
                    if ($result['success']) {
                        $successCount++;
                        $results[] = [
                            'row_number' => $rowNumber,
                            'success' => true,
                            'question_id' => $result['question_id'] ?? null,
                        ];
                    } else {
                        $failCount++;
                        $results[] = [
                            'row_number' => $rowNumber,
                            'success' => false,
                            'error' => $result['error'] ?? 'Unknown error',
                        ];
                    }
                    
                } catch (Throwable $e) {
                    $failCount++;
                    $results[] = [
                        'row_number' => $correction['row_number'] ?? 0,
                        'success' => false,
                        'error' => $e->getMessage(),
                    ];
                }
            }
            
            // Update upload statistics
            $upload->increment('successful_rows', $successCount);
            $upload->decrement('failed_rows', $successCount);
            $upload->increment('correction_attempts');
            
            // Save corrected errors log
            $correctedErrors = $upload->corrected_errors ?? [];
            $correctedErrors[] = [
                'timestamp' => now()->toISOString(),
                'total_corrections' => count($corrections),
                'successful' => $successCount,
                'failed' => $failCount,
                'results' => $results,
            ];
            $upload->update(['corrected_errors' => $correctedErrors]);
            
            return response()->json([
                'success' => true,
                'message' => "Corrections applied: {$successCount} successful, {$failCount} failed",
                'results' => $results,
            ]);
            
        } catch (Throwable $e) {
            Log::error('Failed to apply corrections', [
                'upload_id' => $upload->id,
                'error' => $e->getMessage(),
            ]);
            
            return response()->json([
                'error' => 'Failed to apply corrections: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Resume interrupted import
     */
    public function resumeImport(QuestionUpload $upload)
    {
        $this->authorize('question upload add');
        
        try {
            if (!$upload->can_resume) {
                return response()->json([
                    'error' => 'This import cannot be resumed',
                ], 400);
            }
            
            // Get resume data
            $resumeData = $upload->resume_data ?? [];
            
            if (empty($resumeData)) {
                return response()->json([
                    'error' => 'No resume data available',
                ], 400);
            }
            
            // Restore import state and continue
            $progressKey = "question_upload_progress_{$upload->id}";
            $options = $upload->import_options ?? [];
            
            $service = new PartialImportService($upload->id, $options);
            
            // Get original file
            $filePath = "question/uploads/{$upload->file}";
            if (!Storage::exists($filePath)) {
                return response()->json([
                    'error' => 'Original import file not found',
                ], 404);
            }
            
            // Create importer
            $importer = new QuestionsPartialImport($upload->id, $progressKey, $options);
            
            // Resume import
            $result = $service->processImport(Storage::path($filePath), $importer);
            
            return response()->json([
                'success' => true,
                'message' => 'Import resumed successfully',
                'stats' => $result['stats'] ?? [],
            ]);
            
        } catch (Throwable $e) {
            Log::error('Failed to resume import', [
                'upload_id' => $upload->id,
                'error' => $e->getMessage(),
            ]);
            
            return response()->json([
                'error' => 'Failed to resume import: ' . $e->getMessage(),
            ], 500);
        }
    }
    
    /**
     * Get import configuration options
     */
    public function getImportOptions()
    {
        return response()->json([
            'duplicate_handling' => [
                ['value' => 'skip', 'label' => 'Skip Duplicates'],
                ['value' => 'update', 'label' => 'Update Existing'],
                ['value' => 'fail', 'label' => 'Fail on Duplicate'],
            ],
            'continue_on_error' => [
                ['value' => true, 'label' => 'Continue on Error (Partial Import)'],
                ['value' => false, 'label' => 'Stop on First Error'],
            ],
            'auto_fix_errors' => [
                ['value' => true, 'label' => 'Auto-fix Common Errors'],
                ['value' => false, 'label' => 'No Auto-correction'],
            ],
            'batch_size' => [
                ['value' => 10, 'label' => 'Small (10 rows)'],
                ['value' => 50, 'label' => 'Medium (50 rows)'],
                ['value' => 100, 'label' => 'Large (100 rows)'],
                ['value' => 500, 'label' => 'Extra Large (500 rows)'],
            ],
        ]);
    }
}