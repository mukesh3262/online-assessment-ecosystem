<?php

declare(strict_types=1);

namespace App\Services\Import;

use App\Models\Chapter;
use App\Models\Question;
use App\Models\Subject;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

/**
 * Data Integrity Validator Service
 * 
 * Validates data integrity before and after import operations:
 * - Foreign key constraints validation
 * - Data consistency checks
 * - Duplicate detection
 * - Referential integrity verification
 */
class DataIntegrityValidator
{
    private array $validationErrors = [];
    private array $validationWarnings = [];
    private array $integrityChecks = [];
    private bool $strictMode = false;

    /**
     * Run all integrity checks before import
     *
     * @param array $data Import data to validate
     * @param array $options Validation options
     * @return bool True if all checks pass
     */
    public function validateBeforeImport(array $data, array $options = []): bool
    {
        $this->resetValidation();
        $this->strictMode = $options['strict'] ?? false;

        Log::info('Starting pre-import data integrity validation', [
            'total_rows' => count($data),
            'strict_mode' => $this->strictMode
        ]);

        // Run validation checks
        $this->validateForeignKeyReferences($data);
        $this->checkForDuplicates($data);
        $this->validateDataConsistency($data);
        $this->validateBusinessRules($data);

        // Log validation results
        $this->logValidationResults();

        // In strict mode, warnings are treated as errors
        if ($this->strictMode && !empty($this->validationWarnings)) {
            foreach ($this->validationWarnings as $warning) {
                $this->validationErrors[] = $warning;
            }
            $this->validationWarnings = [];
        }

        return empty($this->validationErrors);
    }

    /**
     * Run integrity checks after import
     *
     * @param array $importResults Results from the import
     * @return array Integrity check results
     */
    public function validateAfterImport(array $importResults): array
    {
        Log::info('Starting post-import data integrity validation', [
            'imported_count' => $importResults['successful_imports'] ?? 0
        ]);

        $checks = [];

        // Check database consistency
        $checks['orphaned_records'] = $this->checkForOrphanedRecords();
        $checks['constraint_violations'] = $this->checkConstraintViolations();
        $checks['data_consistency'] = $this->verifyDataConsistency();
        $checks['duplicate_checks'] = $this->verifyNoDuplicates();

        // Store results
        $this->integrityChecks = $checks;

        // Log any issues found
        foreach ($checks as $checkName => $result) {
            if (!$result['passed']) {
                Log::warning("Post-import integrity check failed: {$checkName}", [
                    'details' => $result['details']
                ]);
            }
        }

        return $checks;
    }

    /**
     * Validate foreign key references
     *
     * @param array $data
     * @return void
     */
    private function validateForeignKeyReferences(array $data): void
    {
        $missingSubjects = [];
        $missingChapters = [];
        $invalidReferences = [];

        foreach ($data as $index => $row) {
            $rowNumber = $row['row_number'] ?? $index + 1;

            // Check subject reference
            if (!empty($row['subject'])) {
                $subjectExists = Subject::where('name', $row['subject'])
                    ->orWhere('id', $row['subject'])
                    ->exists();

                if (!$subjectExists) {
                    $missingSubjects[$row['subject']] = ($missingSubjects[$row['subject']] ?? 0) + 1;
                    $this->addError(
                        $rowNumber,
                        'foreign_key',
                        "Subject '{$row['subject']}' does not exist in the database"
                    );
                }
            }

            // Check chapter reference if provided
            if (!empty($row['chapter_id'])) {
                $chapterExists = Chapter::where('id', $row['chapter_id'])->exists();

                if (!$chapterExists) {
                    $missingChapters[$row['chapter_id']] = ($missingChapters[$row['chapter_id']] ?? 0) + 1;
                    $this->addError(
                        $rowNumber,
                        'foreign_key',
                        "Chapter ID '{$row['chapter_id']}' does not exist in the database"
                    );
                }
            }

            // Validate subject-chapter relationship
            if (!empty($row['subject']) && !empty($row['chapter_id'])) {
                $validRelation = DB::table('chapters')
                    ->join('subjects', 'chapters.subject_id', '=', 'subjects.id')
                    ->where('chapters.id', $row['chapter_id'])
                    ->where('subjects.name', $row['subject'])
                    ->exists();

                if (!$validRelation) {
                    $invalidReferences[] = $rowNumber;
                    $this->addError(
                        $rowNumber,
                        'relationship',
                        "Chapter '{$row['chapter_id']}' does not belong to subject '{$row['subject']}'"
                    );
                }
            }
        }

        // Log summary of foreign key issues
        if (!empty($missingSubjects)) {
            Log::warning('Missing subjects detected', ['subjects' => $missingSubjects]);
        }
        if (!empty($missingChapters)) {
            Log::warning('Missing chapters detected', ['chapters' => $missingChapters]);
        }
        if (!empty($invalidReferences)) {
            Log::warning('Invalid subject-chapter relationships', ['rows' => $invalidReferences]);
        }
    }

    /**
     * Check for duplicate questions
     *
     * @param array $data
     * @return void
     */
    private function checkForDuplicates(array $data): void
    {
        $duplicates = [];
        $codeMap = [];
        $contentMap = [];

        foreach ($data as $index => $row) {
            $rowNumber = $row['row_number'] ?? $index + 1;

            // Check for duplicate codes within import data
            if (!empty($row['code'])) {
                if (isset($codeMap[$row['code']])) {
                    $this->addError(
                        $rowNumber,
                        'duplicate',
                        "Duplicate question code '{$row['code']}' found in row {$codeMap[$row['code']]}"
                    );
                    $duplicates[] = $rowNumber;
                } else {
                    $codeMap[$row['code']] = $rowNumber;

                    // Check against existing database
                    if (Question::where('code', $row['code'])->exists()) {
                        $this->addWarning(
                            $rowNumber,
                            'duplicate',
                            "Question code '{$row['code']}' already exists in database"
                        );
                    }
                }
            }

            // Check for duplicate content (question text + subject + type)
            if (!empty($row['question']) && !empty($row['subject']) && !empty($row['type'])) {
                $contentKey = md5($row['question'] . '|' . $row['subject'] . '|' . $row['type']);
                
                if (isset($contentMap[$contentKey])) {
                    $this->addWarning(
                        $rowNumber,
                        'duplicate_content',
                        "Potential duplicate question content found (similar to row {$contentMap[$contentKey]})"
                    );
                } else {
                    $contentMap[$contentKey] = $rowNumber;

                    // Check against existing database
                    $existingQuestion = Question::where('type', $row['type'])
                        ->whereHas('subject', function ($query) use ($row) {
                            $query->where('name', $row['subject']);
                        })
                        ->where('question', $row['question'])
                        ->first();

                    if ($existingQuestion) {
                        $this->addWarning(
                            $rowNumber,
                            'duplicate_content',
                            "Question with identical content already exists (ID: {$existingQuestion->id})"
                        );
                    }
                }
            }
        }

        if (!empty($duplicates)) {
            Log::info('Duplicate questions detected', [
                'total_duplicates' => count($duplicates),
                'rows' => array_slice($duplicates, 0, 10) // Log first 10
            ]);
        }
    }

    /**
     * Validate data consistency
     *
     * @param array $data
     * @return void
     */
    private function validateDataConsistency(array $data): void
    {
        foreach ($data as $index => $row) {
            $rowNumber = $row['row_number'] ?? $index + 1;

            // Validate MCQ specific rules
            if ($row['type'] === 'mcq' || $row['type'] === 'MCQ') {
                // Check for required options
                $hasOptions = false;
                for ($i = 1; $i <= 5; $i++) {
                    if (!empty($row["option_{$i}"])) {
                        $hasOptions = true;
                        break;
                    }
                }

                if (!$hasOptions) {
                    $this->addError(
                        $rowNumber,
                        'consistency',
                        'MCQ questions must have at least one option'
                    );
                }

                // Check for correct answer specification
                if (empty($row['option_is_correct'])) {
                    $this->addError(
                        $rowNumber,
                        'consistency',
                        'MCQ questions must specify correct option(s)'
                    );
                } else {
                    // Validate correct option numbers
                    $correctOptions = array_map('trim', explode(',', (string)$row['option_is_correct']));
                    foreach ($correctOptions as $optionNum) {
                        if (!in_array($optionNum, ['1', '2', '3', '4', '5'])) {
                            $this->addError(
                                $rowNumber,
                                'consistency',
                                "Invalid correct option number: {$optionNum}"
                            );
                        } elseif (empty($row["option_{$optionNum}"])) {
                            $this->addError(
                                $rowNumber,
                                'consistency',
                                "Correct option {$optionNum} is empty or missing"
                            );
                        }
                    }
                }
            }

            // Validate fill-in-the-blank specific rules
            if ($row['type'] === 'blanks' || $row['type'] === 'BLANKS') {
                if (empty($row['answer'])) {
                    $this->addError(
                        $rowNumber,
                        'consistency',
                        'Fill-in-the-blank questions must have an answer'
                    );
                }

                // Check case sensitivity setting
                if (!empty($row['answer_case_sensitive']) && 
                    !in_array(strtolower($row['answer_case_sensitive']), ['yes', 'no', '1', '0', 'true', 'false'])) {
                    $this->addWarning(
                        $rowNumber,
                        'consistency',
                        "Invalid case sensitivity value: {$row['answer_case_sensitive']}"
                    );
                }
            }

            // Validate marks if provided
            if (isset($row['positive_marks']) && !is_numeric($row['positive_marks'])) {
                $this->addError(
                    $rowNumber,
                    'data_type',
                    'Positive marks must be numeric'
                );
            }

            if (isset($row['negative_marks']) && !is_numeric($row['negative_marks'])) {
                $this->addError(
                    $rowNumber,
                    'data_type',
                    'Negative marks must be numeric'
                );
            }
        }
    }

    /**
     * Validate business rules
     *
     * @param array $data
     * @return void
     */
    private function validateBusinessRules(array $data): void
    {
        foreach ($data as $index => $row) {
            $rowNumber = $row['row_number'] ?? $index + 1;

            // Check for required tags
            if (empty($row['tags'])) {
                $this->addWarning(
                    $rowNumber,
                    'business_rule',
                    'Question has no tags specified'
                );
            }

            // Validate question length
            if (!empty($row['question'])) {
                $questionLength = strlen($row['question']);
                if ($questionLength < 10) {
                    $this->addWarning(
                        $rowNumber,
                        'business_rule',
                        'Question text seems too short (less than 10 characters)'
                    );
                } elseif ($questionLength > 10000) {
                    $this->addWarning(
                        $rowNumber,
                        'business_rule',
                        'Question text is very long (over 10000 characters)'
                    );
                }
            }

            // Check for suspicious patterns (potential data issues)
            if (!empty($row['question'])) {
                if (preg_match('/^test|^demo|^sample/i', $row['question'])) {
                    $this->addWarning(
                        $rowNumber,
                        'data_quality',
                        'Question appears to be test/demo data'
                    );
                }
            }

            // Validate marking scheme
            if (isset($row['positive_marks']) && isset($row['negative_marks'])) {
                $positive = floatval($row['positive_marks']);
                $negative = floatval($row['negative_marks']);

                if ($positive <= 0) {
                    $this->addWarning(
                        $rowNumber,
                        'business_rule',
                        'Positive marks should be greater than zero'
                    );
                }

                if ($negative > 0) {
                    $this->addWarning(
                        $rowNumber,
                        'business_rule',
                        'Negative marks should be zero or negative'
                    );
                }

                if (abs($negative) > $positive) {
                    $this->addWarning(
                        $rowNumber,
                        'business_rule',
                        'Negative marks penalty exceeds positive marks'
                    );
                }
            }
        }
    }

    /**
     * Check for orphaned records after import
     *
     * @return array
     */
    private function checkForOrphanedRecords(): array
    {
        $orphaned = [];

        // Check for question options without questions
        $orphanedOptions = DB::table('question_options')
            ->leftJoin('questions', 'question_options.question_id', '=', 'questions.id')
            ->whereNull('questions.id')
            ->count();

        if ($orphanedOptions > 0) {
            $orphaned['question_options'] = $orphanedOptions;
        }

        // Check for question answers without questions
        $orphanedAnswers = DB::table('question_answers')
            ->leftJoin('questions', 'question_answers.question_id', '=', 'questions.id')
            ->whereNull('questions.id')
            ->count();

        if ($orphanedAnswers > 0) {
            $orphaned['question_answers'] = $orphanedAnswers;
        }

        // Check for question tags without questions
        $orphanedTags = DB::table('question_tags')
            ->leftJoin('questions', 'question_tags.question_id', '=', 'questions.id')
            ->whereNull('questions.id')
            ->count();

        if ($orphanedTags > 0) {
            $orphaned['question_tags'] = $orphanedTags;
        }

        return [
            'passed' => empty($orphaned),
            'details' => $orphaned
        ];
    }

    /**
     * Check for constraint violations
     *
     * @return array
     */
    private function checkConstraintViolations(): array
    {
        $violations = [];

        // Check for questions with invalid subject references
        $invalidSubjects = Question::whereNotIn('subject_id', Subject::pluck('id'))->count();
        if ($invalidSubjects > 0) {
            $violations['invalid_subjects'] = $invalidSubjects;
        }

        // Check for questions with invalid chapter references
        $invalidChapters = Question::whereNotNull('chapter_id')
            ->whereNotIn('chapter_id', Chapter::pluck('id'))
            ->count();
        if ($invalidChapters > 0) {
            $violations['invalid_chapters'] = $invalidChapters;
        }

        return [
            'passed' => empty($violations),
            'details' => $violations
        ];
    }

    /**
     * Verify data consistency after import
     *
     * @return array
     */
    private function verifyDataConsistency(): array
    {
        $inconsistencies = [];

        // Check MCQ questions have options
        $mcqWithoutOptions = Question::where('type', 'mcq')
            ->whereDoesntHave('options')
            ->count();
        if ($mcqWithoutOptions > 0) {
            $inconsistencies['mcq_without_options'] = $mcqWithoutOptions;
        }

        // Check blanks questions have answers
        $blanksWithoutAnswers = Question::where('type', 'blanks')
            ->whereDoesntHave('answer')
            ->count();
        if ($blanksWithoutAnswers > 0) {
            $inconsistencies['blanks_without_answers'] = $blanksWithoutAnswers;
        }

        // Check questions have at least one tag
        $questionsWithoutTags = Question::whereDoesntHave('tags')->count();
        if ($questionsWithoutTags > 0) {
            $inconsistencies['questions_without_tags'] = $questionsWithoutTags;
        }

        return [
            'passed' => empty($inconsistencies),
            'details' => $inconsistencies
        ];
    }

    /**
     * Verify no duplicates were created
     *
     * @return array
     */
    private function verifyNoDuplicates(): array
    {
        $duplicates = [];

        // Check for duplicate question codes
        $duplicateCodes = Question::select('code', DB::raw('COUNT(*) as count'))
            ->whereNotNull('code')
            ->groupBy('code')
            ->having('count', '>', 1)
            ->get();

        if ($duplicateCodes->isNotEmpty()) {
            $duplicates['duplicate_codes'] = $duplicateCodes->toArray();
        }

        return [
            'passed' => empty($duplicates),
            'details' => $duplicates
        ];
    }

    /**
     * Add validation error
     *
     * @param int $rowNumber
     * @param string $type
     * @param string $message
     * @return void
     */
    private function addError(int $rowNumber, string $type, string $message): void
    {
        $this->validationErrors[] = [
            'row' => $rowNumber,
            'type' => $type,
            'message' => $message,
            'severity' => 'error'
        ];
    }

    /**
     * Add validation warning
     *
     * @param int $rowNumber
     * @param string $type
     * @param string $message
     * @return void
     */
    private function addWarning(int $rowNumber, string $type, string $message): void
    {
        $this->validationWarnings[] = [
            'row' => $rowNumber,
            'type' => $type,
            'message' => $message,
            'severity' => 'warning'
        ];
    }

    /**
     * Reset validation state
     *
     * @return void
     */
    private function resetValidation(): void
    {
        $this->validationErrors = [];
        $this->validationWarnings = [];
        $this->integrityChecks = [];
    }

    /**
     * Log validation results
     *
     * @return void
     */
    private function logValidationResults(): void
    {
        if (!empty($this->validationErrors)) {
            Log::error('Data integrity validation errors found', [
                'total_errors' => count($this->validationErrors),
                'errors' => array_slice($this->validationErrors, 0, 10) // Log first 10
            ]);
        }

        if (!empty($this->validationWarnings)) {
            Log::warning('Data integrity validation warnings found', [
                'total_warnings' => count($this->validationWarnings),
                'warnings' => array_slice($this->validationWarnings, 0, 10) // Log first 10
            ]);
        }

        if (empty($this->validationErrors) && empty($this->validationWarnings)) {
            Log::info('Data integrity validation passed with no issues');
        }
    }

    /**
     * Get validation errors
     *
     * @return array
     */
    public function getErrors(): array
    {
        return $this->validationErrors;
    }

    /**
     * Get validation warnings
     *
     * @return array
     */
    public function getWarnings(): array
    {
        return $this->validationWarnings;
    }

    /**
     * Get integrity check results
     *
     * @return array
     */
    public function getIntegrityChecks(): array
    {
        return $this->integrityChecks;
    }

    /**
     * Get validation summary
     *
     * @return array
     */
    public function getValidationSummary(): array
    {
        return [
            'errors_count' => count($this->validationErrors),
            'warnings_count' => count($this->validationWarnings),
            'has_errors' => !empty($this->validationErrors),
            'has_warnings' => !empty($this->validationWarnings),
            'passed' => empty($this->validationErrors),
            'integrity_checks' => $this->integrityChecks
        ];
    }
}