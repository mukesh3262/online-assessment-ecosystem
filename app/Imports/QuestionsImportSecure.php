<?php

declare(strict_types=1);

namespace App\Imports;

use App\Enum\QuestionTypeEnum;
use App\Exceptions\QuestionUpload\DataIntegrityException;
use App\Exceptions\QuestionUpload\ValidationException;
use App\Models\Question;
use App\Models\Subject;
use App\Services\QuestionUpload\ErrorHandler;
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

/**
 * Secure version of QuestionsImport with enhanced error handling
 */
class QuestionsImportSecure implements OnEachRow, SkipsEmptyRows, WithChunkReading, WithHeadingRow, WithStartRow, WithValidation
{
    use Importable;

    private $rows = 0;
    public $failures = [];
    protected $uploadId;
    protected $progressKey;
    protected ErrorHandler $errorHandler;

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
    protected $bufferSize = 50;

    public function __construct($uploadId = null, $progressKey = null, ErrorHandler $errorHandler = null)
    {
        $this->uploadId = $uploadId;
        $this->progressKey = $progressKey;
        $this->errorHandler = $errorHandler ?? new ErrorHandler();
        $this->stats['start_time'] = now();
    }

    public function startRow(): int
    {
        return 2;
    }

    public function chunkSize(): int
    {
        return 100;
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
        if (!$this->progressKey) {
            return;
        }

        $progressData = [
            'status' => 'processing',
            'message' => "Processing row {$this->stats['processed_rows']} of {$this->stats['total_rows']}",
            'progress' => $this->stats['total_rows'] > 0
                ? (int) (($this->stats['processed_rows'] / $this->stats['total_rows']) * 80) + 20
                : 20,
            'processed_rows' => $this->stats['processed_rows'],
            'total_rows' => $this->stats['total_rows'],
            'successful_imports' => $this->stats['successful_imports'],
            'total_errors' => $this->stats['total_errors'],
            'errors' => array_slice($this->stats['errors'], -10),
            'upload_id' => $this->uploadId,
            'updated_at' => now()->toISOString(),
            'question_types' => $this->stats['question_types'],
            'subjects_breakdown' => $this->stats['subjects_breakdown'],
            'new_questions' => $this->stats['new_questions'],
            'duplicate_questions' => $this->stats['duplicate_questions'],
            'updated_questions' => $this->stats['updated_questions'],
        ];

        \Illuminate\Support\Facades\Cache::put($this->progressKey, $progressData, now()->addMinutes(60));
    }

    public function rules(): array
    {
        return [
            'code' => [
                'nullable',
                'string',
                'max:50',
                function ($attribute, $value, $fail) {
                    if (!empty($value)) {
                        // Check for unique code (excluding soft-deleted)
                        if (Question::where('code', $value)->whereNull('deleted_at')->exists()) {
                            $fail("Question code '{$value}' already exists. Please use a different code or leave empty for auto-generation.");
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
                        $fail("Subject '{$value}' not found. Please use a valid subject name from the system.");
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
            'option_1' => [
                'required_if:*.type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                'string',
                'min:1',
            ],
            'option_2' => [
                'required_if:*.type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                'string',
                'min:1',
            ],
            'option_3' => [
                'required_if:*.type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                'string',
                'min:1',
            ],
            'option_4' => [
                'required_if:*.type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                'string',
                'min:1',
            ],
            'option_5' => [
                'nullable',
                'string',
                'min:1',
            ],
            'option_is_correct' => [
                'required_if:*.type,' . QuestionTypeEnum::valueByName('MCQ')['value'],
                'nullable',
                function ($attribute, $value, $fail) {
                    if ($value === null || $value === '') {
                        return;
                    }
                    $validOptions = ['1', '2', '3', '4', '5'];
                    $valueStr = (string) $value;
                    $selectedOptions = array_map('trim', explode(',', $valueStr));

                    foreach ($selectedOptions as $option) {
                        if (!in_array($option, $validOptions, true)) {
                            $fail("Invalid correct option number: {$option}. Valid values are 1-5.");
                        }
                    }
                },
            ],
            'answer' => [
                'required_if:*.type,' . QuestionTypeEnum::valueByName('BLANKS')['value'],
                'nullable',
                'string',
                'min:1',
            ],
            'answer_alternative' => [
                'nullable',
                'string',
            ],
            'answer_case_sensitive' => [
                'required_if:*.type,' . QuestionTypeEnum::valueByName('BLANKS')['value'],
                'nullable',
                'string',
                'in:Yes,No',
            ],
        ];
    }

    public function customValidationMessages()
    {
        return [
            'code.unique' => 'Question code already exists. Please use a different code or leave empty.',
            'type.required' => 'Question type is required.',
            'type.in' => 'Invalid question type. Valid types are: ' . implode(', ', QuestionTypeEnum::values()),
            'tags.required' => 'At least one tag is required for categorization.',
            'subject.required' => 'Subject is required.',
            'question.required' => 'Question text is required.',
            'question.min' => 'Question text must be at least 3 characters.',
            'option_1.required_if' => 'Option 1 is required for MCQ questions.',
            'option_2.required_if' => 'Option 2 is required for MCQ questions.',
            'option_3.required_if' => 'Option 3 is required for MCQ questions.',
            'option_4.required_if' => 'Option 4 is required for MCQ questions.',
            'option_is_correct.required_if' => 'You must specify which option(s) are correct for MCQ questions.',
            'answer.required_if' => 'Answer is required for fill-in-the-blank questions.',
            'answer_case_sensitive.required_if' => 'Case sensitivity setting is required for fill-in-the-blank questions.',
            'answer_case_sensitive.in' => 'Case sensitivity must be either "Yes" or "No".',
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

        // Track statistics immediately for all rows
        $this->trackQuestionStats($row, 'processed');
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

        $this->rowBuffer = [];
    }

    /**
     * Handle completion of import
     */
    public function __destruct()
    {
        // Process any remaining rows in buffer
        if (!empty($this->rowBuffer)) {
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
            // Validate required data using custom exceptions
            $this->validateRowData($row, $rowNumber);

            DB::beginTransaction();

            // Find subject with better error handling
            $subject = Subject::where('name', $row['subject'])->first();
            if (!$subject) {
                throw DataIntegrityException::subjectNotFound($row['subject'], $rowNumber);
            }

            // Process content with sanitization
            $processedQuestion = $this->sanitizeAndProcessContent($row['question'] ?? '');
            $processedSolution = $this->sanitizeAndProcessContent($row['solution'] ?? '');
            $processedAnswer = $this->sanitizeAndProcessContent($row['answer'] ?? '');
            $processedAlternativeAnswer = $this->sanitizeAndProcessContent($row['answer_alternative'] ?? '');

            // Check for existing questions
            $existingQuestion = Question::where([
                'type' => $row['type'],
                'question' => $processedQuestion,
                'subject_id' => $subject->id,
            ])->first();

            if ($existingQuestion) {
                $this->handleExistingQuestion($existingQuestion, $row, $rowNumber, $processedSolution, $processedAnswer, $processedAlternativeAnswer);
                return;
            }

            // Create new question
            $questionData = [
                'type' => $row['type'],
                'question' => $processedQuestion,
                'subject_id' => $subject->id,
                'solution' => $processedSolution,
                'status' => Question::STATUS_PENDING,
            ];
            
            // Handle question code
            if (!empty($row['code'])) {
                if (Question::where('code', $row['code'])->exists()) {
                    throw DataIntegrityException::duplicateQuestionCode($row['code'], $rowNumber);
                }
                $questionData['code'] = $row['code'];
            }

            $question = Question::create($questionData);

            $this->stats['new_questions']++;
            $this->updateSubjectStats($row, 'new');

            // Process tags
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
        // Check required fields
        if (empty($row['type'])) {
            throw ValidationException::missingRequiredField('type', $rowNumber);
        }

        if (empty($row['subject'])) {
            throw ValidationException::missingRequiredField('subject', $rowNumber);
        }

        if (empty($row['question'])) {
            throw ValidationException::missingRequiredField('question', $rowNumber);
        }

        if (empty($row['tags'])) {
            throw ValidationException::missingRequiredField('tags', $rowNumber);
        }

        // Validate question type
        $validTypes = QuestionTypeEnum::values();
        if (!in_array($row['type'], $validTypes)) {
            throw ValidationException::invalidQuestionType($row['type'], $rowNumber, $validTypes);
        }

        // Type-specific validation
        if ($row['type'] === QuestionTypeEnum::valueByName('MCQ')['value']) {
            if (empty($row['option_1']) || empty($row['option_2']) || empty($row['option_3']) || empty($row['option_4'])) {
                throw ValidationException::missingMCQOptions($rowNumber);
            }
            if (empty($row['option_is_correct'])) {
                throw ValidationException::missingCorrectAnswer($rowNumber, 'MCQ');
            }
        } elseif ($row['type'] === QuestionTypeEnum::valueByName('BLANKS')['value']) {
            if (empty($row['answer'])) {
                throw ValidationException::missingCorrectAnswer($rowNumber, 'BLANKS');
            }
            if (empty($row['answer_case_sensitive'])) {
                throw ValidationException::missingRequiredField('answer_case_sensitive', $rowNumber);
            }
        }
    }

    /**
     * Handle existing question
     */
    private function handleExistingQuestion($existingQuestion, $row, $rowNumber, $processedSolution, $processedAnswer, $processedAlternativeAnswer): void
    {
        if ($existingQuestion->status === Question::STATUS_PENDING) {
            // Update existing pending question
            $existingQuestion->update([
                'solution' => $processedSolution,
                'status' => Question::STATUS_PENDING,
            ]);
            
            // Update question-specific data
            if ($row['type'] === QuestionTypeEnum::valueByName('BLANKS')['value']) {
                $existingQuestion->answer()->delete();
                $this->processFillInBlankAnswer($existingQuestion, $row, $processedAnswer, $processedAlternativeAnswer, $rowNumber);
            } else {
                $existingQuestion->options()->delete();
                $this->processMCQOptions($existingQuestion, $row, $rowNumber);
            }
            
            // Update tags
            $existingQuestion->tags()->delete();
            $this->processTags($existingQuestion, $row['tags'] ?? '', $rowNumber);
            
            $this->stats['updated_questions']++;
            $this->updateSubjectStats($row, 'updated');
            
            DB::commit();
            $this->stats['successful_imports']++;
        } else {
            // Question exists and is approved/rejected - skip as duplicate
            $this->errorHandler->addWarning(
                "Question already exists with ID: {$existingQuestion->id} and status: {$existingQuestion->status}",
                $rowNumber,
                ['existing_id' => $existingQuestion->id, 'status' => $existingQuestion->status]
            );
            
            $this->stats['duplicate_questions']++;
            $this->updateSubjectStats($row, 'duplicate');
            DB::rollBack();
        }
    }

    /**
     * Sanitize and process content
     */
    private function sanitizeAndProcessContent(string $content): string
    {
        // Remove potential XSS vectors
        $content = strip_tags($content, '<p><br><strong><em><u><img><table><tr><td><th><ul><ol><li>');
        
        // Escape special characters
        $content = htmlspecialchars($content, ENT_QUOTES | ENT_HTML5, 'UTF-8', false);
        
        // Process links and images if needed
        return $this->processContentWithLinks($content);
    }

    /**
     * Process content with links (simplified version)
     */
    private function processContentWithLinks(string $content): string
    {
        // This is a simplified version - implement full logic as needed
        return trim($content);
    }

    /**
     * Process tags
     */
    private function processTags($question, $tagsString, $rowNumber): void
    {
        if (empty($tagsString)) {
            $this->errorHandler->addWarning('No tags provided for question', $rowNumber);
            return;
        }

        $tagsStr = (string) $tagsString;
        $tags = explode(',', $tagsStr);
        $processedTags = 0;

        foreach ($tags as $tag) {
            $trimmedTag = trim($tag);
            if (!empty($trimmedTag)) {
                $question->tags()->updateOrCreate(
                    ['tag' => $trimmedTag],
                    []
                );
                $processedTags++;
                
                // Update tag statistics
                if (!isset($this->stats['tags_summary'][$trimmedTag])) {
                    $this->stats['tags_summary'][$trimmedTag] = 0;
                }
                $this->stats['tags_summary'][$trimmedTag]++;
            }
        }

        if ($processedTags === 0) {
            $this->errorHandler->addWarning('No valid tags found after processing', $rowNumber);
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
            throw ValidationException::invalidFieldValue('answer', $processedAnswer, $rowNumber);
        }
    }

    /**
     * Process MCQ options
     */
    private function processMCQOptions($question, $row, $rowNumber): void
    {
        try {
            $optionValue = $row['option_is_correct'] ?? '';
            $optionStr = (string) $optionValue;
            $correctOptions = collect(explode(',', $optionStr))
                ->map(fn ($value) => trim($value))
                ->filter()
                ->unique();

            if ($correctOptions->isEmpty()) {
                throw ValidationException::missingCorrectAnswer($rowNumber, 'MCQ');
            }

            $questionOptions = [];
            for ($i = 1; $i <= 5; $i++) {
                $optionKey = "option_{$i}";
                $optionText = $row[$optionKey] ?? '';

                if (!empty($optionText)) {
                    $processedOption = $this->sanitizeAndProcessContent($optionText);
                    $questionOptions[] = [
                        'option' => $processedOption,
                        'order' => $i,
                        'is_correct' => $correctOptions->contains((string) $i) ? 1 : 0,
                    ];
                }
            }

            if (count($questionOptions) < 2) {
                throw ValidationException::missingMCQOptions($rowNumber, 2);
            }

            $hasCorrectOption = collect($questionOptions)->contains('is_correct', 1);
            if (!$hasCorrectOption) {
                throw ValidationException::missingCorrectAnswer($rowNumber, 'MCQ');
            }

            $question->options()->createMany($questionOptions);

        } catch (ValidationException $e) {
            throw $e;
        } catch (Throwable $e) {
            throw new ValidationException('Failed to create MCQ options: ' . $e->getMessage(), ['row_number' => $rowNumber]);
        }
    }

    /**
     * Handle row processing errors
     */
    private function handleRowError(Throwable $e, $row, $rowNumber): void
    {
        $this->stats['total_errors']++;

        // Use error handler to process the exception
        $errorData = $this->errorHandler->handle($e, $rowNumber, $row);

        $this->stats['errors'][] = $errorData;
        $this->stats['detailed_errors'][] = $errorData;

        Log::channel('question_import')->warning('Row processing failed', [
            'upload_id' => $this->uploadId,
            'row_number' => $rowNumber,
            'error' => $errorData,
        ]);
    }

    /**
     * Track question statistics
     */
    private function trackQuestionStats($row, $action = 'new'): void
    {
        $questionType = $row['type'] ?? 'unknown';
        
        if ($questionType === QuestionTypeEnum::valueByName('MCQ')['value']) {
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
    }

    /**
     * Initialize subject statistics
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
}