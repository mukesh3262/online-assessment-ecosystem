<?php

declare(strict_types=1);

namespace App\Imports;

use App\Enum\QuestionTypeEnum;
use App\Models\Question;
use App\Models\Subject;
use App\Services\PartialImportService;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\OnEachRow;
use Maatwebsite\Excel\Concerns\SkipsEmptyRows;
use Maatwebsite\Excel\Concerns\SkipsErrors;
use Maatwebsite\Excel\Concerns\SkipsFailures;
use Maatwebsite\Excel\Concerns\SkipsOnError;
use Maatwebsite\Excel\Concerns\SkipsOnFailure;
use Maatwebsite\Excel\Concerns\WithBatchInserts;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithStartRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Row;
use Maatwebsite\Excel\Validators\Failure;
use Throwable;

class QuestionsPartialImport implements 
    OnEachRow, 
    SkipsEmptyRows, 
    WithChunkReading, 
    WithHeadingRow, 
    WithStartRow, 
    WithValidation,
    SkipsOnError,
    SkipsOnFailure,
    WithBatchInserts
{
    use Importable, SkipsErrors, SkipsFailures;

    protected $uploadId;
    protected $progressKey;
    protected $partialImportService;
    protected $importOptions;
    
    // Buffer for batch processing
    protected $rowBuffer = [];
    protected $bufferSize = 50;
    
    // Row tracking
    protected $currentRow = 0;
    protected $successfulRows = [];
    protected $failedRows = [];
    protected $skippedRows = [];
    protected $recoverableErrors = [];
    
    // Savepoint management
    protected $useSavepoints = true;
    protected $currentSavepoint = null;
    protected $savepointCounter = 0;
    
    // Statistics
    protected $stats = [
        'total_rows' => 0,
        'processed_rows' => 0,
        'successful_imports' => 0,
        'failed_imports' => 0,
        'total_errors' => 0,
        'skipped_duplicates' => 0,
        'updated_duplicates' => 0,
        'recoverable_errors' => 0,
        'validation_errors' => 0,
        'duplicate_questions' => 0,
        'errors' => [],
        'detailed_errors' => [],
        'warnings' => [],
        'start_time' => null,
        'end_time' => null,
    ];

    // Import configuration
    protected $config = [
        'duplicate_handling' => 'skip', // skip, update, fail
        'continue_on_error' => true,
        'max_consecutive_errors' => 10,
        'auto_fix_errors' => true,
        'validate_before_save' => true,
        'use_transactions' => true,
        'batch_size' => 50,
    ];

    public function __construct($uploadId = null, $progressKey = null, array $options = [])
    {
        $this->uploadId = $uploadId;
        $this->progressKey = $progressKey;
        $this->stats['start_time'] = now();
        $this->config = array_merge($this->config, $options);
        $this->useSavepoints = $this->config['use_transactions'];
        
        // Initialize partial import service if needed
        if ($this->config['continue_on_error']) {
            $this->partialImportService = new PartialImportService($uploadId, $options);
        }
    }

    public function startRow(): int
    {
        return 2;
    }

    public function chunkSize(): int
    {
        return $this->config['batch_size'];
    }

    public function batchSize(): int
    {
        return $this->config['batch_size'];
    }

    /**
     * Enhanced validation rules with better error messages
     */
    public function rules(): array
    {
        return [
            'code' => [
                'nullable',
                'string',
                'max:50',
                function ($attribute, $value, $fail) {
                    if (!empty($value)) {
                        $exists = Question::where('code', $value)
                            ->whereNull('deleted_at')
                            ->exists();
                        
                        if ($exists) {
                            if ($this->config['duplicate_handling'] === 'fail') {
                                $fail("Question code '{$value}' already exists.");
                            }
                            // Otherwise, mark as duplicate for handling
                            $this->markAsDuplicate($this->currentRow, 'code', $value);
                        }
                    }
                },
            ],
            'type' => [
                'required',
                Rule::in(QuestionTypeEnum::values()),
            ],
            'tags' => [
                'required',
                'string',
                'min:1',
            ],
            'subject' => [
                'required',
                'string',
                function ($attribute, $value, $fail) {
                    if (!Subject::where('name', $value)->exists()) {
                        // Try to auto-fix by case-insensitive search
                        $subject = Subject::whereRaw('LOWER(name) = ?', [strtolower($value)])->first();
                        if ($subject && $this->config['auto_fix_errors']) {
                            // Auto-correct the subject name
                            $this->autoCorrectField('subject', $subject->name);
                        } else {
                            $fail("Subject '{$value}' not found.");
                        }
                    }
                },
            ],
            'question' => [
                'required',
                'string',
                'min:3',
            ],
            'solution' => [
                'nullable',
                'string',
            ],
            // MCQ specific validations
            'option_1' => [
                'required_if:type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                'string',
            ],
            'option_2' => [
                'required_if:type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                'string',
            ],
            'option_3' => [
                'required_if:type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                'string',
            ],
            'option_4' => [
                'required_if:type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                'string',
            ],
            'option_5' => [
                'nullable',
                'string',
            ],
            'option_is_correct' => [
                'required_if:type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                function ($attribute, $value, $fail) {
                    if ($value === null || $value === '') {
                        return;
                    }
                    
                    // Auto-fix common formats
                    $value = $this->normalizeCorrectOptions($value);
                    
                    $validOptions = ['1', '2', '3', '4', '5'];
                    $selectedOptions = array_map('trim', explode(',', (string)$value));
                    
                    foreach ($selectedOptions as $option) {
                        if (!in_array($option, $validOptions, true)) {
                            $fail("Invalid option number: {$option}. Must be 1-5.");
                        }
                    }
                },
            ],
            // Fill in blanks specific validations
            'answer' => [
                'required_if:type,' . QuestionTypeEnum::valueByName('BLANKS')['value'],
                'nullable',
                // Accept any type - will convert to string during processing
            ],
            'answer_alternative' => [
                'nullable',
                'string',
            ],
            'answer_case_sensitive' => [
                'required_if:type,' . QuestionTypeEnum::valueByName('BLANKS')['value'],
                'nullable',
                function ($attribute, $value, $fail) {
                    if ($value === null || $value === '') {
                        return;
                    }
                    
                    // Auto-fix common variations
                    $normalized = $this->normalizeYesNo($value);
                    if (!in_array($normalized, ['Yes', 'No'])) {
                        $fail("Must be 'Yes' or 'No'. Got: {$value}");
                    }
                },
            ],
        ];
    }

    /**
     * Process each row with enhanced error handling
     */
    public function onRow(Row $currentRow)
    {
        $this->currentRow = $currentRow->getIndex();
        $this->stats['total_rows']++;
        
        $row = $currentRow->toArray();
        $rowNumber = $currentRow->getIndex();
        
        try {
            // Apply auto-corrections if enabled
            if ($this->config['auto_fix_errors']) {
                $row = $this->autoFixRow($row);
            }
            
            // Check for duplicates before processing
            $duplicateCheck = $this->checkForDuplicate($row);
            if ($duplicateCheck['is_duplicate']) {
                $this->handleDuplicate($row, $rowNumber, $duplicateCheck);
                return;
            }
            
            // Start transaction savepoint if enabled
            if ($this->useSavepoints) {
                $this->createSavepoint($rowNumber);
            }
            
            // Process the question
            $result = $this->processQuestion($row, $rowNumber);
            
            if ($result['success']) {
                $this->handleSuccess($row, $rowNumber, $result);
                
                // Release savepoint on success
                if ($this->useSavepoints) {
                    $this->releaseSavepoint();
                }
            } else {
                $this->handleFailure($row, $rowNumber, $result);
                
                // Rollback to savepoint on failure
                if ($this->useSavepoints) {
                    $this->rollbackToSavepoint();
                }
            }
            
        } catch (Throwable $e) {
            $this->handleException($row, $rowNumber, $e);
            
            // Rollback to savepoint on exception
            if ($this->useSavepoints) {
                $this->rollbackToSavepoint();
            }
            
            // Decide whether to continue
            if (!$this->shouldContinue()) {
                throw $e;
            }
        }
        
        $this->stats['processed_rows']++;
        $this->updateProgress();
    }

    /**
     * Process a single question with full error handling
     */
    protected function processQuestion($row, $rowNumber)
    {
        try {
            DB::beginTransaction();
            
            // Get subject
            $subject = Subject::where('name', $row['subject'])->first();
            if (!$subject) {
                throw new Exception("Subject '{$row['subject']}' not found");
            }
            
            // Process content
            $processedQuestion = $this->processContentWithLinks($row['question'] ?? '');
            $processedSolution = $this->processContentWithLinks($row['solution'] ?? '');
            
            // Prepare question data
            $questionData = [
                'type' => $row['type'],
                'question' => $processedQuestion,
                'subject_id' => $subject->id,
                'solution' => $processedSolution,
                'status' => Question::STATUS_PENDING,
            ];
            
            // Handle code field
            if (!empty($row['code'])) {
                $questionData['code'] = $row['code'];
            }
            
            // Create question
            $question = Question::create($questionData);
            
            // Process tags
            $this->processTags($question, $row['tags'] ?? '');
            
            // Process type-specific data
            if ($row['type'] === QuestionTypeEnum::valueByName('BLANKS')['value']) {
                $this->processFillInBlankAnswer($question, $row);
            } else {
                $this->processMCQOptions($question, $row);
            }
            
            DB::commit();
            
            return [
                'success' => true,
                'question_id' => $question->id,
                'message' => 'Question imported successfully',
            ];
            
        } catch (Throwable $e) {
            DB::rollBack();
            
            return [
                'success' => false,
                'error' => $e->getMessage(),
                'recoverable' => $this->isRecoverableError($e),
                'exception' => get_class($e),
            ];
        }
    }

    /**
     * Auto-fix common errors in row data
     */
    protected function autoFixRow($row)
    {
        // Trim all string values
        foreach ($row as $key => $value) {
            if (is_string($value)) {
                $row[$key] = trim($value);
            }
        }
        
        // Fix Yes/No fields
        if (isset($row['answer_case_sensitive'])) {
            $row['answer_case_sensitive'] = $this->normalizeYesNo($row['answer_case_sensitive']);
        }
        
        // Fix option_is_correct format
        if (isset($row['option_is_correct'])) {
            $row['option_is_correct'] = $this->normalizeCorrectOptions($row['option_is_correct']);
        }
        
        // Remove surrounding quotes if present
        foreach ($row as $key => $value) {
            if (is_string($value) && strlen($value) > 1) {
                if ((str_starts_with($value, '"') && str_ends_with($value, '"')) ||
                    (str_starts_with($value, "'") && str_ends_with($value, "'"))) {
                    $row[$key] = substr($value, 1, -1);
                }
            }
        }
        
        // Auto-convert answer fields to strings to prevent validation errors
        $answerFields = ['answer', 'answer_alternative', 'option_is_correct'];
        foreach ($answerFields as $field) {
            if (isset($row[$field]) && !is_string($row[$field])) {
                // Convert numbers and other types to strings
                $row[$field] = (string) $row[$field];
            }
        }
        
        return $row;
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
        
        return $value;
    }

    /**
     * Normalize correct option numbers
     */
    protected function normalizeCorrectOptions($value)
    {
        // Remove any non-numeric characters except commas
        $value = preg_replace('/[^0-9,]/', '', $value);
        
        // Remove duplicate commas
        $value = preg_replace('/,+/', ',', $value);
        
        // Trim commas from edges
        return trim($value, ',');
    }

    /**
     * Check for duplicate questions
     */
    protected function checkForDuplicate($row)
    {
        // Check by code
        if (!empty($row['code'])) {
            $existing = Question::where('code', $row['code'])
                ->whereNull('deleted_at')
                ->first();
                
            if ($existing) {
                return [
                    'is_duplicate' => true,
                    'existing_id' => $existing->id,
                    'match_type' => 'code',
                    'existing' => $existing,
                ];
            }
        }
        
        // Check by content
        $subject = Subject::where('name', $row['subject'] ?? '')->first();
        if ($subject && !empty($row['question'])) {
            $processedQuestion = $this->processContentWithLinks($row['question']);
            
            $existing = Question::where([
                'type' => $row['type'] ?? '',
                'question' => $processedQuestion,
                'subject_id' => $subject->id,
            ])->first();
            
            if ($existing) {
                return [
                    'is_duplicate' => true,
                    'existing_id' => $existing->id,
                    'match_type' => 'content',
                    'existing' => $existing,
                ];
            }
        }
        
        return ['is_duplicate' => false];
    }

    /**
     * Handle duplicate based on configuration
     */
    protected function handleDuplicate($row, $rowNumber, $duplicateInfo)
    {
        switch ($this->config['duplicate_handling']) {
            case 'skip':
                $this->skippedRows[] = [
                    'row_number' => $rowNumber,
                    'data' => $row,
                    'reason' => 'duplicate',
                    'existing_id' => $duplicateInfo['existing_id'],
                ];
                $this->stats['skipped_duplicates']++;
                
                Log::channel('question_import')->info('Skipped duplicate', [
                    'row_number' => $rowNumber,
                    'existing_id' => $duplicateInfo['existing_id'],
                ]);
                break;
                
            case 'update':
                try {
                    $this->updateExistingQuestion($duplicateInfo['existing'], $row);
                    $this->stats['updated_duplicates']++;
                    
                    Log::channel('question_import')->info('Updated duplicate', [
                        'row_number' => $rowNumber,
                        'question_id' => $duplicateInfo['existing_id'],
                    ]);
                } catch (Throwable $e) {
                    $this->handleFailure($row, $rowNumber, [
                        'success' => false,
                        'error' => "Failed to update duplicate: " . $e->getMessage(),
                    ]);
                }
                break;
                
            case 'fail':
                $this->handleFailure($row, $rowNumber, [
                    'success' => false,
                    'error' => "Duplicate question found (ID: {$duplicateInfo['existing_id']})",
                    'recoverable' => false,
                ]);
                break;
        }
    }

    /**
     * Update existing question with new data
     */
    protected function updateExistingQuestion($question, $row)
    {
        DB::beginTransaction();
        
        try {
            // Update basic fields
            $question->update([
                'solution' => $this->processContentWithLinks($row['solution'] ?? ''),
                'updated_at' => now(),
            ]);
            
            // Update tags
            if (!empty($row['tags'])) {
                $question->tags()->delete();
                $this->processTags($question, $row['tags']);
            }
            
            // Update type-specific data
            if ($question->type === QuestionTypeEnum::valueByName('BLANKS')['value']) {
                $question->answer()->delete();
                $this->processFillInBlankAnswer($question, $row);
            } else {
                $question->options()->delete();
                $this->processMCQOptions($question, $row);
            }
            
            DB::commit();
            
        } catch (Throwable $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Process tags
     */
    protected function processTags($question, $tagsString)
    {
        if (empty($tagsString)) {
            return;
        }
        
        $tags = array_map('trim', explode(',', $tagsString));
        
        foreach ($tags as $tag) {
            if (!empty($tag)) {
                $question->tags()->updateOrCreate(['tag' => $tag]);
            }
        }
    }

    /**
     * Process fill-in-blank answer
     */
    protected function processFillInBlankAnswer($question, $row)
    {
        // Ensure answer is string before processing
        $answerValue = $row['answer'] ?? '';
        if (!is_string($answerValue)) {
            $answerValue = (string) $answerValue;
        }
        
        $alternativeValue = $row['answer_alternative'] ?? '';
        if (!is_string($alternativeValue)) {
            $alternativeValue = (string) $alternativeValue;
        }
        
        $processedAnswer = $this->processContentWithLinks($answerValue);
        $processedAlternative = $this->processContentWithLinks($alternativeValue);
        
        $question->answer()->create([
            'answer' => $processedAnswer,
            'is_case_sensitive' => ($row['answer_case_sensitive'] ?? 'No') === 'Yes' ? 1 : 0,
            'alternative_answer' => $processedAlternative,
        ]);
    }

    /**
     * Process MCQ options
     */
    protected function processMCQOptions($question, $row)
    {
        $correctOptions = collect(explode(',', (string)($row['option_is_correct'] ?? '')))
            ->map(fn($v) => trim($v))
            ->filter()
            ->unique();
        
        $questionOptions = [];
        
        for ($i = 1; $i <= 5; $i++) {
            $optionKey = "option_{$i}";
            $optionText = $row[$optionKey] ?? '';
            
            if (!empty($optionText)) {
                $processedOption = $this->processContentWithLinks($optionText);
                $questionOptions[] = [
                    'option' => $processedOption,
                    'order' => $i,
                    'is_correct' => $correctOptions->contains((string)$i) ? 1 : 0,
                ];
            }
        }
        
        if (!empty($questionOptions)) {
            $question->options()->createMany($questionOptions);
        }
    }

    /**
     * Process content with links (simplified version)
     */
    protected function processContentWithLinks($content)
    {
        if (empty($content)) {
            return '';
        }
        
        // Process base64 images
        $content = $this->processBase64Images($content);
        
        // Process URLs
        $content = $this->processUrls($content);
        
        // Wrap in paragraph if needed
        if (!preg_match('/<[^>]+>/', $content)) {
            $content = "<p>{$content}</p>";
        }
        
        return $content;
    }

    /**
     * Process base64 images
     */
    protected function processBase64Images($content)
    {
        $pattern = '/data:image\/([^;,\s]+);base64,([A-Za-z0-9+\/=\s]+)/';
        
        return preg_replace_callback($pattern, function($matches) {
            try {
                $mimeType = trim($matches[1]);
                $base64Data = preg_replace('/\s+/', '', $matches[2]);
                
                $imageData = base64_decode($base64Data);
                if ($imageData === false) {
                    return '[Invalid Image Data]';
                }
                
                $extension = $mimeType === 'jpeg' ? 'jpg' : strtolower($mimeType);
                $fileName = 'imported_' . uniqid() . '.' . $extension;
                $filePath = "question/imported/{$fileName}";
                
                Storage::disk('public')->put($filePath, $imageData);
                $imageUrl = Storage::disk('public')->url($filePath);
                
                return '<img src="' . $imageUrl . '" alt="Imported Image" style="max-width: 100%; height: auto;" />';
                
            } catch (\Exception $e) {
                Log::error("Error processing base64 image: " . $e->getMessage());
                return '[Image Processing Error]';
            }
        }, $content);
    }

    /**
     * Process URLs
     */
    protected function processUrls($content)
    {
        preg_match_all('/(?<!src=")(?<!href=")https?:\/\/[^\s<>"]+/', $content, $matches);
        $urls = $matches[0];
        
        foreach ($urls as $url) {
            if (preg_match('/drive\.google\.com\/file\/d\/(.*?)\//', $url, $driveMatches)) {
                // Google Drive link
                $fileId = $driveMatches[1];
                $driveUrl = "https://drive.google.com/uc?id=$fileId";
                
                try {
                    $response = Http::timeout(30)->get($driveUrl);
                    if ($response->successful()) {
                        $imageContent = $response->body();
                        $mimeType = $response->header('Content-Type');
                        
                        if (str_starts_with($mimeType, 'image/')) {
                            $extension = explode('/', $mimeType)[1];
                            $fileName = 'drive_' . uniqid() . '.' . $extension;
                            $filePath = "question/drive/{$fileName}";
                            
                            Storage::disk('public')->put($filePath, $imageContent);
                            $imageUrl = Storage::disk('public')->url($filePath);
                            
                            $imageHtml = '<img src="' . $imageUrl . '" alt="Google Drive Image" style="max-width: 100%; height: auto;" />';
                            $content = str_replace($url, $imageHtml, $content);
                        }
                    }
                } catch (\Exception $e) {
                    Log::warning("Failed to process Google Drive URL: " . $e->getMessage());
                }
            } else {
                // Direct URL
                $imageHtml = '<img src="' . htmlspecialchars($url) . '" alt="External Image" style="max-width: 100%; height: auto;" />';
                $content = str_replace($url, $imageHtml, $content);
            }
        }
        
        return $content;
    }

    /**
     * Handle successful import
     */
    protected function handleSuccess($row, $rowNumber, $result)
    {
        $this->successfulRows[] = [
            'row_number' => $rowNumber,
            'question_id' => $result['question_id'] ?? null,
            'message' => $result['message'] ?? 'Success',
        ];
        
        $this->stats['successful_imports']++;
        
        Log::channel('question_import')->debug('Row imported successfully', [
            'upload_id' => $this->uploadId,
            'row_number' => $rowNumber,
            'question_id' => $result['question_id'] ?? null,
        ]);
    }

    /**
     * Handle import failure
     */
    protected function handleFailure($row, $rowNumber, $result)
    {
        $failedRow = [
            'row_number' => $rowNumber,
            'data' => $row,
            'error' => $result['error'] ?? 'Unknown error',
            'recoverable' => $result['recoverable'] ?? false,
            'timestamp' => now()->toISOString(),
        ];
        
        $this->failedRows[] = $failedRow;
        $this->stats['failed_imports']++;
        $this->stats['total_errors']++;
        
        if ($failedRow['recoverable']) {
            $this->stats['recoverable_errors']++;
            $this->recoverableErrors[] = $failedRow;
        }
        
        // Add to detailed errors for reporting
        $this->stats['detailed_errors'][] = [
            'row' => $rowNumber,
            'errors' => [$result['error'] ?? 'Unknown error'],
            'values' => $row,
        ];
        
        Log::channel('question_import')->warning('Row import failed', [
            'upload_id' => $this->uploadId,
            'row_number' => $rowNumber,
            'error' => $result['error'] ?? 'Unknown error',
            'recoverable' => $result['recoverable'] ?? false,
        ]);
    }

    /**
     * Handle exception during import
     */
    protected function handleException($row, $rowNumber, Throwable $e)
    {
        $this->handleFailure($row, $rowNumber, [
            'success' => false,
            'error' => $e->getMessage(),
            'recoverable' => $this->isRecoverableError($e),
            'exception' => get_class($e),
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
        
        // Duplicate errors might be recoverable
        if ($e instanceof \Illuminate\Database\QueryException) {
            if (str_contains($e->getMessage(), 'Duplicate entry')) {
                return true;
            }
        }
        
        // Format/data errors are often fixable
        if (str_contains($e->getMessage(), 'format') || 
            str_contains($e->getMessage(), 'invalid') ||
            str_contains($e->getMessage(), 'required')) {
            return true;
        }
        
        return false;
    }

    /**
     * Determine if import should continue after errors
     */
    protected function shouldContinue()
    {
        if (!$this->config['continue_on_error']) {
            return false;
        }
        
        // Check consecutive error limit
        $recentErrors = array_slice($this->failedRows, -$this->config['max_consecutive_errors']);
        if (count($recentErrors) >= $this->config['max_consecutive_errors']) {
            Log::channel('question_import')->error('Too many consecutive errors, stopping import', [
                'upload_id' => $this->uploadId,
                'consecutive_errors' => count($recentErrors),
            ]);
            return false;
        }
        
        return true;
    }

    /**
     * Create database savepoint
     */
    protected function createSavepoint($rowNumber)
    {
        $this->savepointCounter++;
        $this->currentSavepoint = "import_row_{$rowNumber}_{$this->savepointCounter}";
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
            try {
                DB::statement("ROLLBACK TO SAVEPOINT {$this->currentSavepoint}");
                DB::statement("RELEASE SAVEPOINT {$this->currentSavepoint}");
            } catch (\Exception $e) {
                Log::warning('Failed to rollback to savepoint', [
                    'savepoint' => $this->currentSavepoint,
                    'error' => $e->getMessage(),
                ]);
            }
            $this->currentSavepoint = null;
        }
    }

    /**
     * Update import progress
     */
    protected function updateProgress()
    {
        if (!$this->progressKey) {
            return;
        }
        
        $progressData = [
            'status' => 'processing',
            'message' => "Processing row {$this->stats['processed_rows']} of {$this->stats['total_rows']}",
            'progress' => $this->stats['total_rows'] > 0
                ? (int)(($this->stats['processed_rows'] / $this->stats['total_rows']) * 100)
                : 0,
            'processed_rows' => $this->stats['processed_rows'],
            'total_rows' => $this->stats['total_rows'],
            'successful_imports' => $this->stats['successful_imports'],
            'failed_imports' => $this->stats['failed_imports'],
            'skipped_duplicates' => $this->stats['skipped_duplicates'],
            'updated_duplicates' => $this->stats['updated_duplicates'],
            'recoverable_errors' => $this->stats['recoverable_errors'],
            'errors' => array_slice($this->stats['detailed_errors'], -10),
            'updated_at' => now()->toISOString(),
        ];
        
        cache()->put($this->progressKey, $progressData, now()->addMinutes(60));
    }

    /**
     * Mark row as duplicate
     */
    protected function markAsDuplicate($rowNumber, $matchType, $matchValue)
    {
        // This is used during validation to track duplicates
        // The actual handling happens in handleDuplicate method
    }

    /**
     * Auto-correct field value
     */
    protected function autoCorrectField($field, $correctedValue)
    {
        // This would be used to auto-correct field values during validation
        // Implementation depends on specific requirements
    }

    /**
     * Get import statistics
     */
    public function getImportStats()
    {
        $this->stats['end_time'] = now();
        return $this->stats;
    }

    /**
     * Get failed rows for export
     */
    public function getFailedRows()
    {
        return $this->failedRows;
    }

    /**
     * Get recoverable errors for correction
     */
    public function getRecoverableErrors()
    {
        return $this->recoverableErrors;
    }

    /**
     * Handle validation failure (from SkipsOnFailure trait)
     */
    public function onFailure(Failure ...$failures)
    {
        foreach ($failures as $failure) {
            $this->stats['validation_errors']++;
            $this->stats['total_errors']++;
            
            $this->stats['detailed_errors'][] = [
                'row' => $failure->row(),
                'attribute' => $failure->attribute(),
                'errors' => $failure->errors(),
                'values' => $failure->values(),
            ];
            
            Log::channel('question_import')->warning('Validation failure', [
                'upload_id' => $this->uploadId,
                'row' => $failure->row(),
                'attribute' => $failure->attribute(),
                'errors' => $failure->errors(),
            ]);
        }
    }

    /**
     * Handle general error (from SkipsOnError trait)
     */
    public function onError(\Throwable $e)
    {
        Log::channel('question_import')->error('Import error', [
            'upload_id' => $this->uploadId,
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);
        
        // Continue processing if configured
        if (!$this->config['continue_on_error']) {
            throw $e;
        }
    }
    
    /**
     * Process batch of buffered rows
     */
    public function processBatch(): void
    {
        if (empty($this->rowBuffer)) {
            return;
        }

        foreach ($this->rowBuffer as $bufferedRow) {
            $this->processQuestion($bufferedRow['row_data'], $bufferedRow['row_number']);
        }

        $this->rowBuffer = [];
    }
    
    /**
     * Add row to buffer
     */
    protected function addToBuffer($row, $rowNumber): void
    {
        $this->rowBuffer[] = [
            'row_data' => $row,
            'row_number' => $rowNumber,
        ];

        // Process buffer when it reaches the batch size
        if (count($this->rowBuffer) >= $this->bufferSize) {
            $this->processBatch();
        }
    }
    
    /**
     * Destructor to process remaining buffer
     */
    public function __destruct()
    {
        // Process any remaining rows in buffer
        if (!empty($this->rowBuffer)) {
            $this->processBatch();
        }
    }
}