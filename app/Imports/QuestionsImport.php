<?php

declare(strict_types=1);

namespace App\Imports;

use App\Enum\QuestionTypeEnum;
use App\Models\Question;
use App\Models\Subject;
use Exception;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Maatwebsite\Excel\Concerns\Importable;
use Maatwebsite\Excel\Concerns\OnEachRow;
use Maatwebsite\Excel\Concerns\SkipsEmptyRows;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithStartRow;
use Maatwebsite\Excel\Concerns\WithValidation;
use Maatwebsite\Excel\Row;
use Throwable;

class QuestionsImport implements OnEachRow, SkipsEmptyRows, WithChunkReading, WithHeadingRow, WithStartRow, WithValidation
{
    use Importable;

    private $rows = 0;

    public $failures = [];

    protected $uploadId;

    protected $progressKey;

    protected $stats = [
        'total_rows' => 0,
        'processed_rows' => 0,
        'successful_imports' => 0,
        'total_errors' => 0,
        'errors' => [],
        'detailed_errors' => [],
        'warnings' => [],
        'start_time' => null,
        'end_time' => null,
        // Detailed breakdown statistics
        'question_types' => [
            'MCQ_4_options' => 0,
            'MCQ_5_options' => 0,
            'FILL_IN_BLANKS' => 0,
            'other_types' => 0,
        ],
        'subjects_breakdown' => [],
        'new_questions' => 0,
        'duplicate_questions' => 0,
        'updated_questions' => 0,
        'tags_summary' => [],
    ];

    protected $rowBuffer = [];

    protected $bufferSize = 250; // Increased buffer size for better performance with large files

    public function __construct($uploadId = null, $progressKey = null)
    {
        $this->uploadId = $uploadId;
        $this->progressKey = $progressKey;
        $this->stats['start_time'] = now();
    }

    public function startRow(): int
    {
        return 2;
    }

    public function chunkSize(): int
    {
        return 500; // Increased from 100 to 500 for better performance with large files
    }

    public function getRowCount(): int
    {
        return $this->rows;
    }

    public function getImportStats(): array
    {
        $this->stats['end_time'] = now();

        return $this->stats;
    }

    /**
     * Update progress in cache
     */
    private function updateProgress(): void
    {
        if (! $this->progressKey) {
            return;
        }

        $progressData = [
            'status' => 'processing',
            'message' => "Processing row {$this->stats['processed_rows']} of {$this->stats['total_rows']}",
            'progress' => $this->stats['total_rows'] > 0
                ? (int) (($this->stats['processed_rows'] / $this->stats['total_rows']) * 80) + 20 // 20-100%
                : 20,
            'processed_rows' => $this->stats['processed_rows'],
            'total_rows' => $this->stats['total_rows'],
            'successful_imports' => $this->stats['successful_imports'],
            'total_errors' => $this->stats['total_errors'],
            'errors' => array_slice($this->stats['errors'], -10), // Keep last 10 errors for UI
            'upload_id' => $this->uploadId,
            'updated_at' => now()->toISOString(),
            // Include detailed statistics
            'question_types' => $this->stats['question_types'],
            'subjects_breakdown' => $this->stats['subjects_breakdown'],
            'new_questions' => $this->stats['new_questions'],
            'duplicate_questions' => $this->stats['duplicate_questions'],
            'updated_questions' => $this->stats['updated_questions'],
            'tags_summary' => array_slice($this->stats['tags_summary'], 0, 20), // Top 20 tags
        ];

        \Illuminate\Support\Facades\Cache::put($this->progressKey, $progressData, now()->addMinutes(60));
    }

    public function rules(): array
    {
        return [
            'code' => [
                'nullable', // Allow code from CSV, but not required
                'string',
                'max:50',
                'regex:/^[^"]*$/',
                'unique:questions,code,NULL,id,deleted_at,NULL', // Ignore soft-deleted records
            ],
            'type' => [
                'regex:/^[^"]*$/',
                Rule::in(QuestionTypeEnum::values()),
            ],
            'tags' => [
                'required',
                'regex:/^[^"]*$/',
            ],
            'subject' => [
                'required',
                'string',
                'in:'.implode(',', Subject::all()->pluck('name')->toArray()),
            ],
            'question' => [
                'required',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
                'min:3',
            ],
            'solution' => [
                'nullable',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
            ],

            'option_1' => [
                'required_if:*.type,'.QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
                'min:1',
            ],
            'option_2' => [
                'required_if:*.type,'.QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
                'min:1',
            ],
            'option_3' => [
                'required_if:*.type,'.QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
                'min:1',
            ],
            'option_4' => [
                'required_if:*.type,'.QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
                'min:1',
            ],
            'option_5' => [
                'nullable',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
                'min:1',
            ],
            'option_is_correct' => [
                'required_if:*.type,'.QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                function ($attribute, $value, $fail) {
                    if ($value === null || $value === '') {
                        return;
                    }

                    $validOptions = ['1', '2', '3', '4', '5'];
                    // Convert to string and handle both string and numeric values
                    $valueStr = (string) $value;
                    $selectedOptions = array_map('trim', explode(',', $valueStr));

                    foreach ($selectedOptions as $option) {
                        if (! in_array($option, $validOptions, true)) {
                            return $fail("The $attribute field contains an invalid option number: $option.");
                        }
                    }
                },
            ],
            'answer' => [
                'required_if:*.type,'.QuestionTypeEnum::valueByName('BLANKS')['value'],
                'nullable',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
                'min:1',
            ],

            'answer_alternative' => [
                'nullable',
                // Temporarily disable quotes validation for base64 content
                // 'regex:/^[^"]*$/',
            ],
            'answer_case_sensitive' => [
                'required_if:*.type,'.QuestionTypeEnum::valueByName('BLANKS')['value'],
                'nullable',
                'regex:/^[^"]*$/',
                'in:Yes,No',
            ],
        ];
    }

    public function customValidationMessages()
    {
        return [
            'code.unique' => 'Question code ":input" already exists in the database (active question). Please use a different code or leave empty for auto-generation.',
            'code.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'code']),
            'type.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'type']),
            'tags.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'tags']),
            'subject.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'subject']),
            'question.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'question']),
            'solution.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'solution']),

            'option_1.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'option 1']),
            'option_2.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'option 2']),
            'option_3.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'option 3']),
            'option_4.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'option 4']),
            'option_5.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'option 5']),
            'option_is_correct.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'option is correct']),

            'answer.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'answer']),

            'answer_alternative.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'answer alternative']),
            'answer_case_sensitive.regex' => __('validation.custom.csv.quotes_not_allowed', ['attribute' => 'answer case sensitive']),
        ];
    }

    public function onRow(Row $currentRow)
    {
        $this->stats['total_rows']++;
        $row = $currentRow->toArray();
        $rowNumber = $currentRow->getIndex();
        
        // Auto-convert answer fields to strings to prevent validation errors
        $answerFields = ['answer', 'answer_alternative', 'option_is_correct'];
        foreach ($answerFields as $field) {
            if (isset($row[$field]) && !is_string($row[$field])) {
                // Convert numbers and other types to strings
                $row[$field] = (string) $row[$field];
            }
        }

        // Track statistics immediately for all rows (before any processing that might fail)
        $this->trackQuestionStats($row, 'processed');
        
        // Initialize subject stats for all rows
        $this->initializeSubjectStats($row);

        try {
            Log::channel('question_import')->debug("Processing row {$rowNumber}", [
                'upload_id' => $this->uploadId,
                'row_data' => array_intersect_key($row, array_flip(['type', 'subject', 'question'])),
            ]);

            // Add to buffer for batch processing
            $this->rowBuffer[] = [
                'row_data' => $row,
                'row_number' => $rowNumber,
            ];

            // Process buffer when it reaches the batch size
            if (count($this->rowBuffer) >= $this->bufferSize) {
                $this->processBatch();
            }

            // Update progress every 10 rows
            if ($this->stats['processed_rows'] % 10 === 0) {
                $this->updateProgress();
            }

        } catch (Throwable $e) {
            $this->handleRowError($e, $row, $rowNumber);
        }
    }

    /**
     * Process buffered rows in batch
     */
    public function processBatch(): void
    {
        if (empty($this->rowBuffer)) {
            return;
        }

        foreach ($this->rowBuffer as $bufferedRow) {
            $this->insertTheQuestion($bufferedRow['row_data'], $bufferedRow['row_number']);
        }

        $this->rowBuffer = []; // Clear buffer
        
        // Force garbage collection after processing batch to free memory
        if ($this->stats['processed_rows'] % 1000 === 0) {
            gc_collect_cycles();
            
            // Log memory usage periodically
            Log::channel('question_import')->debug('Memory usage checkpoint', [
                'upload_id' => $this->uploadId,
                'processed_rows' => $this->stats['processed_rows'],
                'memory_usage' => memory_get_usage(true) / 1024 / 1024 . 'MB',
                'peak_memory' => memory_get_peak_usage(true) / 1024 / 1024 . 'MB',
            ]);
        }
    }

    /**
     * Handle completion of import
     */
    public function __destruct()
    {
        // Process any remaining rows in buffer
        if (! empty($this->rowBuffer)) {
            $this->processBatch();
        }

        // Final progress update
        $this->updateProgress();

        Log::channel('question_import')->info('Import completed', [
            'upload_id' => $this->uploadId,
            'stats' => $this->getImportStats(),
        ]);
    }

    public function insertTheQuestion($row, $rowNumber)
    {
        $this->stats['processed_rows']++;

        try {
            // Validate required data
            $this->validateRowData($row, $rowNumber);

            DB::beginTransaction();

            $subject = Subject::where('name', $row['subject'])->first();
            if (! $subject) {
                throw new Exception("Subject '{$row['subject']}' not found in database");
            }

            // Process content with enhanced error handling
            $processedQuestion = $this->processContentWithLinks($row['question'] ?? '');
            $processedSolution = $this->processContentWithLinks($row['solution'] ?? '');
            $processedAnswer = $this->processContentWithLinks($row['answer'] ?? '');
            $processedAlternativeAnswer = $this->processContentWithLinks($row['answer_alternative'] ?? '');

            // Check for existing questions with better logic
            $existingQuestion = Question::where([
                'type' => $row['type'],
                'question' => $processedQuestion,
                'subject_id' => $subject->id,
            ])->first();

            if ($existingQuestion) {
                // Check if existing question can be updated (only if status is pending)
                if ($existingQuestion->status === Question::STATUS_PENDING) {
                    // Update existing pending question
                    $existingQuestion->update([
                        'solution' => $processedSolution,
                        'status' => Question::STATUS_PENDING, // Keep as pending
                    ]);
                    
                    // Update/recreate question-specific data (options/answers)
                    if ($row['type'] === QuestionTypeEnum::valueByName('BLANKS')['value']) {
                        // Delete existing answer and create new one
                        $existingQuestion->answer()->delete();
                        $this->processFillInBlankAnswer($existingQuestion, $row, $processedAnswer, $processedAlternativeAnswer, $rowNumber);
                    } else {
                        // Delete existing options and create new ones
                        $existingQuestion->options()->delete();
                        $this->processMCQOptions($existingQuestion, $row, $rowNumber);
                    }
                    
                    // Update tags
                    $existingQuestion->tags()->delete();
                    $this->processTags($existingQuestion, $row['tags'] ?? '', $rowNumber);
                    
                    $this->stats['updated_questions']++;
                    $this->updateSubjectStats($row, 'updated');
                    
                    Log::channel('question_import')->debug('Updated pending question', [
                        'upload_id' => $this->uploadId,
                        'row_number' => $rowNumber,
                        'question_id' => $existingQuestion->id,
                        'updated_count' => $this->stats['updated_questions'],
                    ]);
                    
                    DB::commit();
                    $this->stats['successful_imports']++;
                    return;
                } else {
                    // Question exists and is approved/rejected - skip as duplicate
                    $this->addWarning($rowNumber, 'duplicate_question', "Question already exists with ID: {$existingQuestion->id} and status: {$existingQuestion->status}");
                    $this->stats['duplicate_questions']++;
                    $this->updateSubjectStats($row, 'duplicate');
                    DB::rollBack();
                    
                    Log::channel('question_import')->debug('Duplicate question found (not updatable)', [
                        'upload_id' => $this->uploadId,
                        'row_number' => $rowNumber,
                        'existing_question_id' => $existingQuestion->id,
                        'status' => $existingQuestion->status,
                        'duplicate_count' => $this->stats['duplicate_questions'],
                    ]);

                    return; // Skip duplicate
                }
            }

            // Prepare question data
            $questionData = [
                'type' => $row['type'],
                'question' => $processedQuestion,
                'subject_id' => $subject->id,
                'solution' => $processedSolution,
                'status' => Question::STATUS_PENDING, // Set default status
            ];
            
            // Use CSV code if provided, otherwise let auto-generation handle it
            if (!empty($row['code'])) {
                // Check if this code already exists (ignore soft-deleted records)
                $existingWithCode = Question::where('code', $row['code'])->exists();
                if ($existingWithCode) {
                    throw new Exception("Question code '{$row['code']}' already exists in the database");
                }
                $questionData['code'] = $row['code'];
            }

            // Create new question
            $question = Question::create($questionData);

            // Track as new question
            $this->stats['new_questions']++;
            $this->updateSubjectStats($row, 'new');

            // Process tags with validation
            $this->processTags($question, $row['tags'] ?? '', $rowNumber);

            // Process question type specific data
            if ($row['type'] === QuestionTypeEnum::valueByName('BLANKS')['value']) {
                $this->processFillInBlankAnswer($question, $row, $processedAnswer, $processedAlternativeAnswer, $rowNumber);
            } else {
                $this->processMCQOptions($question, $row, $rowNumber);
            }

            DB::commit();
            $this->stats['successful_imports']++;

            Log::channel('question_import')->debug('Successfully imported question', [
                'upload_id' => $this->uploadId,
                'row_number' => $rowNumber,
                'question_id' => $question->id,
                'type' => $row['type'],
            ]);

        } catch (Throwable $e) {
            DB::rollBack();
            $this->handleRowError($e, $row, $rowNumber);
        }
    }
    /**
     * Validate row data before processing
     */
    private function validateRowData($row, $rowNumber): void
    {
        $requiredFields = ['type', 'subject', 'question', 'tags'];
        // Note: 'code' is optional - if not provided, system will auto-generate

        foreach ($requiredFields as $field) {
            if (empty($row[$field])) {
                throw new Exception("Required field '{$field}' is missing or empty");
            }
        }

        // Type-specific validation
        if ($row['type'] === QuestionTypeEnum::valueByName('MCQ')['value']) {
            if (empty($row['option_1']) || empty($row['option_2']) || empty($row['option_3']) || empty($row['option_4'])) {
                throw new Exception('MCQ questions require at least 4 options');
            }
            if (empty($row['option_is_correct'])) {
                throw new Exception("MCQ questions require 'option_is_correct' field");
            }
        } elseif ($row['type'] === QuestionTypeEnum::valueByName('BLANKS')['value']) {
            if (empty($row['answer'])) {
                throw new Exception("Fill-in-the-blank questions require 'answer' field");
            }
            if (empty($row['answer_case_sensitive'])) {
                throw new Exception("Fill-in-the-blank questions require 'answer_case_sensitive' field");
            }
        }
    }

    /**
     * Process tags with error handling
     */
    private function processTags($question, $tagsString, $rowNumber): void
    {
        if (empty($tagsString)) {
            $this->addWarning($rowNumber, 'empty_tags', 'No tags provided for question');

            return;
        }

        // Ensure tagsString is a string
        $tagsStr = (string) $tagsString;
        $tags = explode(',', $tagsStr);
        $processedTags = 0;

        foreach ($tags as $tag) {
            $trimmedTag = trim($tag);
            if (! empty($trimmedTag)) {
                $question->tags()->updateOrCreate(
                    ['tag' => $trimmedTag],
                    []
                );
                $processedTags++;
            }
        }

        if ($processedTags === 0) {
            $this->addWarning($rowNumber, 'no_valid_tags', 'No valid tags found after processing');
        }
    }

    /**
     * Process fill-in-the-blank answer
     */
    private function processFillInBlankAnswer($question, $row, $processedAnswer, $processedAlternativeAnswer, $rowNumber): void
    {
        try {
            $question->answer()->create([
                'answer' => $processedAnswer,
                'is_case_sensitive' => ($row['answer_case_sensitive'] ?? 'No') === 'Yes' ? 1 : 0,
                'alternative_answer' => $processedAlternativeAnswer,
            ]);
        } catch (Throwable $e) {
            throw new Exception('Failed to create fill-in-blank answer: '.$e->getMessage());
        }
    }

    /**
     * Process MCQ options with enhanced validation
     */
    private function processMCQOptions($question, $row, $rowNumber): void
    {
        try {
            // Safely handle string/numeric values for option_is_correct
            $optionValue = $row['option_is_correct'] ?? '';
            $optionStr = (string) $optionValue;
            $correctOptions = collect(explode(',', $optionStr))
                ->map(fn ($value) => trim($value))
                ->filter()
                ->unique();

            if ($correctOptions->isEmpty()) {
                throw new Exception('No correct options specified');
            }

            // Validate correct option numbers
            $invalidOptions = $correctOptions->filter(function ($option) {
                return ! in_array($option, ['1', '2', '3', '4', '5'], true);
            });

            if ($invalidOptions->isNotEmpty()) {
                throw new Exception('Invalid correct option numbers: '.$invalidOptions->implode(', '));
            }

            $questionOptions = [];
            for ($i = 1; $i <= 5; $i++) {
                $optionKey = "option_{$i}";
                $optionText = $row[$optionKey] ?? '';

                if (! empty($optionText)) {
                    // Apply same rich content processing to options as questions
                    $processedOption = $this->processContentWithLinks($optionText);
                    $questionOptions[] = [
                        'option' => $processedOption,
                        'order' => $i,
                        'is_correct' => $correctOptions->contains((string) $i) ? 1 : 0,
                    ];
                }
            }

            if (count($questionOptions) < 2) {
                throw new Exception('MCQ questions must have at least 2 options');
            }

            // Check if at least one option is marked as correct
            $hasCorrectOption = collect($questionOptions)->contains('is_correct', 1);
            if (! $hasCorrectOption) {
                throw new Exception('At least one option must be marked as correct');
            }

            $question->options()->createMany($questionOptions);

        } catch (Throwable $e) {
            throw new Exception('Failed to create MCQ options: '.$e->getMessage());
        }
    }

    /**
     * Handle row processing errors
     */
    private function handleRowError(Throwable $e, $row, $rowNumber): void
    {
        $this->stats['total_errors']++;

        $errorData = [
            'row_number' => $rowNumber,
            'error_type' => get_class($e),
            'message' => $e->getMessage(),
            'row_data' => array_intersect_key($row, array_flip(['type', 'subject', 'question'])), // Only log relevant fields
        ];

        $this->stats['errors'][] = $errorData;
        
        // Format error data to match frontend expectations
        $this->stats['detailed_errors'][] = [
            'row' => $rowNumber, // Frontend expects 'row', not 'row_number'
            'attribute' => $this->guessErrorAttribute($e->getMessage(), $row), // Try to determine which column has the issue
            'errors' => [$e->getMessage()], // Frontend expects 'errors' array
            'message' => $e->getMessage(), // Fallback message field
            'values' => $row, // Full row data for context
            'timestamp' => now()->toISOString(),
        ];

        Log::channel('question_import')->warning('Row processing failed', [
            'upload_id' => $this->uploadId,
            'row_number' => $rowNumber,
            'error' => $e->getMessage(),
            'row_preview' => array_slice($row, 0, 5), // Log first 5 fields for context
        ]);
    }

    /**
     * Guess which column has the error based on error message
     */
    private function guessErrorAttribute($errorMessage, $row): string
    {
        $message = strtolower($errorMessage);
        
        // Check if error message mentions specific fields
        $fieldMentions = [
            'code' => ['code'],
            'type' => ['type', 'question type'],
            'tags' => ['tags', 'tag'],
            'subject' => ['subject'],
            'question' => ['question', 'question text'],
            'solution' => ['solution'],
            'option_1' => ['option 1', 'option_1'],
            'option_2' => ['option 2', 'option_2'],
            'option_3' => ['option 3', 'option_3'],
            'option_4' => ['option 4', 'option_4'],
            'option_5' => ['option 5', 'option_5'],
            'option_is_correct' => ['option is correct', 'correct option', 'option_is_correct'],
            'answer' => ['answer'],
            'answer_alternative' => ['answer alternative', 'alternative answer', 'answer_alternative'],
            'answer_case_sensitive' => ['case sensitive', 'answer_case_sensitive'],
        ];
        
        foreach ($fieldMentions as $field => $keywords) {
            foreach ($keywords as $keyword) {
                if (strpos($message, $keyword) !== false) {
                    return $field;
                }
            }
        }
        
        // Check if any column in the row is empty or problematic
        foreach ($row as $key => $value) {
            if (empty($value) && strpos($message, 'required') !== false) {
                return $key;
            }
        }
        
        // Default fallback
        return 'general';
    }

    /**
     * Add warning to stats
     */
    private function addWarning($rowNumber, $type, $message): void
    {
        $this->stats['warnings'][] = [
            'row_number' => $rowNumber,
            'type' => $type,
            'message' => $message,
            'timestamp' => now()->toISOString(),
        ];
    }

    /**
     * Track detailed question statistics
     */
    private function trackQuestionStats($row, $action = 'new'): void
    {
        // Track question type breakdown
        $questionType = $row['type'] ?? 'unknown';
        
        if ($questionType === QuestionTypeEnum::valueByName('MCQ')['value']) {
            // Count MCQ options to determine if it's 4 or 5 options
            $optionCount = 0;
            for ($i = 1; $i <= 5; $i++) {
                if (!empty($row["option_$i"] ?? '')) {
                    $optionCount++;
                }
            }
            
            if ($optionCount === 4) {
                $this->stats['question_types']['MCQ_4_options']++;
            } elseif ($optionCount === 5) {
                $this->stats['question_types']['MCQ_5_options']++;
            } else {
                $this->stats['question_types']['other_types']++;
            }
        } elseif ($questionType === QuestionTypeEnum::valueByName('BLANKS')['value']) {
            $this->stats['question_types']['FILL_IN_BLANKS']++;
        } else {
            $this->stats['question_types']['other_types']++;
        }

        // Track tags (for all questions)
        $tagsString = $row['tags'] ?? '';
        if (!empty($tagsString)) {
            $tags = array_map('trim', explode(',', $tagsString));
            foreach ($tags as $tag) {
                if (!empty($tag)) {
                    if (!isset($this->stats['tags_summary'][$tag])) {
                        $this->stats['tags_summary'][$tag] = 0;
                    }
                    $this->stats['tags_summary'][$tag]++;
                }
            }
        }
    }

    /**
     * Initialize subject statistics for all rows
     */
    private function initializeSubjectStats($row): void
    {
        $subject = $row['subject'] ?? 'Unknown';
        if (!isset($this->stats['subjects_breakdown'][$subject])) {
            $this->stats['subjects_breakdown'][$subject] = [
                'total' => 0,
                'new' => 0,
                'duplicate' => 0,
                'updated' => 0,
            ];
        }
        $this->stats['subjects_breakdown'][$subject]['total']++;
    }

    /**
     * Update subject-specific statistics
     */
    private function updateSubjectStats($row, $action): void
    {
        $subject = $row['subject'] ?? 'Unknown';
        if (isset($this->stats['subjects_breakdown'][$subject])) {
            $this->stats['subjects_breakdown'][$subject][$action]++;
        }
    }
    public function processContentWithLinks($content)
    {
        $contentParts = [];
        $matches = [];

        // Match all URLs in the content
        preg_match_all('/https?:\/\/[^\s]+/', $content, $matches);
        $urls = $matches[0];

        foreach ($urls as $url) {
            if (preg_match('/drive\.google\.com\/file\/d\/(.*?)\//', $url, $driveMatches)) {
                // Google Drive link
                $fileId = $driveMatches[1];
                $driveUrl = "https://drive.google.com/uc?id=$fileId";
                $response = Http::get($driveUrl);

                if ($response->successful()) {
                    $imageContent = $response->body();
                    $mimeType = $response->header('Content-Type');

                    if (str_starts_with($mimeType, 'image/')) {
                        // Generate unique filename
                        $extension = explode('/', $mimeType)[1];
                        $fileName = 'question_'.time().'.'.$extension;

                        // Save the image
                        Storage::disk('public')->put("question/drive/{$fileName}", $imageContent);

                        // Add the image tag
                        $contentParts[] = '<p><img src="'.Storage::url("question/drive/{$fileName}").'" alt="Google Drive Image" height="200px" width="350px"></p>';
                    }
                }
            } else {
                // Direct URL
                $contentParts[] = '<p><img src="'.htmlspecialchars($url).'" alt="Link Image" height="200px" width="350px"></p>';
            }

            // Remove the processed URL from the content
            $content = str_replace($url, '', $content);
        }

        // Add remaining text content
        $sanitizedText = htmlspecialchars(trim($content));
        if (! empty($sanitizedText)) {
            // $contentParts[] = "<p>{$sanitizedText}</p>";
            array_unshift($contentParts, "<p>{$sanitizedText}</p>");
        }

        return implode('', $contentParts);
    }

    /**
     * Restore base64 placeholders that were replaced during pre-processing
     */
    private function restoreBase64Placeholders($content)
    {
        $cacheKey = "base64_map_{$this->uploadId}";
        $replacementMap = \Cache::get($cacheKey, []);
        
        if (!empty($replacementMap)) {
            // Restore all placeholders with original base64 data
            foreach ($replacementMap as $placeholder => $originalData) {
                $content = str_replace($placeholder, $originalData, $content);
            }
            
            Log::info('Restored base64 placeholders', [
                'upload_id' => $this->uploadId,
                'restored_count' => count($replacementMap)
            ]);
        }
        
        return $content;
    }

    /**
     * Clean HTML entities to plain text
     */
    private function cleanHtmlEntities($content)
    {
        // Convert common HTML entities to plain text
        $entities = [
            '&nbsp;' => ' ',
            '&amp;' => '&',
            '&lt;' => '<',
            '&gt;' => '>',
            '&quot;' => '"',
            '&#39;' => "'",
            '&hellip;' => '...',
            '&mdash;' => '—',
            '&ndash;' => '–',
        ];
        
        return str_replace(array_keys($entities), array_values($entities), $content);
    }

    /**
     * Process multiple base64 images from CSV content
     */
    private function processBase64Images($content)
    {
        // More flexible pattern to match base64 images including those with quotes or whitespace
        $pattern = '/data:image\/([^;,\s]+);base64,([A-Za-z0-9+\/=\s]+)/';
        $imageCounter = 0;
        
        // Process all base64 images found in the content
        $processedContent = preg_replace_callback($pattern, function($matches) use (&$imageCounter) {
            try {
                $imageCounter++;
                $mimeType = trim($matches[1]); // png, jpg, etc.
                $base64Data = preg_replace('/\s+/', '', $matches[2]); // Remove any whitespace from base64
                
                Log::info("Processing base64 image #{$imageCounter}", [
                    'upload_id' => $this->uploadId,
                    'mime_type' => $mimeType,
                    'base64_length' => strlen($base64Data)
                ]);
                
                // Decode base64 data
                $imageData = base64_decode($base64Data);
                
                if ($imageData === false) {
                    Log::warning("Failed to decode base64 image data #{$imageCounter}");
                    return "[Invalid Image Data #{$imageCounter}]";
                }
                
                // Generate unique filename with counter for multiple images
                $extension = $mimeType === 'jpeg' ? 'jpg' : strtolower($mimeType);
                $fileName = 'imported_' . uniqid() . '_' . $imageCounter . '.' . $extension;
                
                // Save the image to public storage
                $filePath = "question/imported/{$fileName}";
                $saved = Storage::disk('public')->put($filePath, $imageData);
                
                if ($saved) {
                    // Return proper img tag that TinyMCE would generate
                    $imageUrl = Storage::disk('public')->url($filePath);
                    $imgTag = '<img src="' . $imageUrl . '" alt="Imported Image ' . $imageCounter . '" style="max-width: 100%; height: auto; margin: 5px;" />';
                    
                    Log::info("Successfully processed base64 image #{$imageCounter}", [
                        'upload_id' => $this->uploadId,
                        'filename' => $fileName,
                        'url' => $imageUrl
                    ]);
                    
                    return $imgTag;
                } else {
                    Log::warning("Failed to save imported image #{$imageCounter}: " . $fileName);
                    return "[Image Save Failed #{$imageCounter}]";
                }
                
            } catch (\Exception $e) {
                Log::error("Error processing base64 image #{$imageCounter}: " . $e->getMessage());
                return "[Image Processing Error #{$imageCounter}]";
            }
        }, $content);
        
        // Log the overall processing results
        if ($imageCounter > 0) {
            Log::info("Completed base64 processing", [
                'upload_id' => $this->uploadId,
                'images_processed' => $imageCounter,
                'original_content_length' => strlen($content),
                'processed_content_length' => strlen($processedContent),
                'contains_img_tags' => strpos($processedContent, '<img') !== false
            ]);
        }
        
        return $processedContent;
    }

    /**
     * Process multiple URLs (Google Drive, direct links) from CSV content
     */
    private function processUrls($content)
    {
        $processedContent = $content;
        $urlCounter = 0;

        // Match URLs that are NOT already inside HTML attributes (to avoid double processing)
        // This regex looks for URLs not preceded by src=" or href="
        preg_match_all('/(?<!src=")(?<!href=")https?:\/\/[^\s<>"]+/', $content, $matches);
        $urls = $matches[0];

        foreach ($urls as $url) {
            $urlCounter++;
            $imageHtml = '';
            
            if (preg_match('/drive\.google\.com\/file\/d\/(.*?)\//', $url, $driveMatches)) {
                // Google Drive link processing
                $fileId = $driveMatches[1];
                $driveUrl = "https://drive.google.com/uc?id=$fileId";
                
                try {
                    $response = Http::timeout(30)->get($driveUrl);

                    if ($response->successful()) {
                        $imageContent = $response->body();
                        $mimeType = $response->header('Content-Type');

                        if (str_starts_with($mimeType, 'image/')) {
                            // Generate unique filename with counter
                            $extension = explode('/', $mimeType)[1];
                            $fileName = 'drive_' . uniqid() . '_' . $urlCounter . '.' . $extension;

                            // Save the image
                            $filePath = "question/drive/{$fileName}";
                            Storage::disk('public')->put($filePath, $imageContent);

                            // Create image HTML
                            $imageUrl = Storage::disk('public')->url($filePath);
                            $imageHtml = '<img src="' . $imageUrl . '" alt="Google Drive Image ' . $urlCounter . '" style="max-width: 100%; height: auto; margin: 5px;" />';
                        }
                    }
                } catch (\Exception $e) {
                    Log::warning("Failed to process Google Drive URL #{$urlCounter}: " . $e->getMessage());
                    $imageHtml = "[Google Drive Image #{$urlCounter} - Failed to Load]";
                }
            } else {
                // Direct URL - validate and add with proper styling
                if (filter_var($url, FILTER_VALIDATE_URL)) {
                    $imageHtml = '<img src="' . htmlspecialchars($url) . '" alt="External Image ' . $urlCounter . '" style="max-width: 100%; height: auto; margin: 5px;" />';
                } else {
                    $imageHtml = "[Invalid URL #{$urlCounter}]";
                }
            }

            // Replace the URL with the processed image HTML
            $processedContent = str_replace($url, $imageHtml, $processedContent);
        }

        // Log URL processing for debugging
        if ($urlCounter > 0) {
            Log::info("Processed {$urlCounter} URLs in content", [
                'upload_id' => $this->uploadId,
                'content_preview' => substr($content, 0, 100) . '...'
            ]);
        }

        return $processedContent;
    }

    /**
     * Wrap plain text content in paragraph tags (preserve existing HTML)
     */
    private function wrapTextContent($content)
    {
        $content = trim($content);
        
        // If content is empty, return empty
        if (empty($content)) {
            return '';
        }
        
        // If content already contains HTML tags (like our processed images), return as-is
        if (preg_match('/<[^>]+>/', $content)) {
            return $content;
        }
        
        // Only wrap plain text without HTML in paragraph tags
        return "<p>{$content}</p>";
    }
}
