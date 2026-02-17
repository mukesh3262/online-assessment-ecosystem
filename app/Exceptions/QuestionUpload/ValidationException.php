<?php

declare(strict_types=1);

namespace App\Exceptions\QuestionUpload;

/**
 * Exception for CSV validation errors
 */
class ValidationException extends QuestionUploadException
{
    protected string $userMessage = 'The uploaded file contains validation errors';
    protected string $errorCode = 'VALIDATION_ERROR';
    protected string $severity = 'error';

    /**
     * Create exception for missing required field
     */
    public static function missingRequiredField(string $field, int $rowNumber): self
    {
        return new self(
            "Required field '{$field}' is missing at row {$rowNumber}",
            [
                'row_number' => $rowNumber,
                'field' => $field,
                'suggestion' => "Please ensure the '{$field}' column contains a value for all rows",
            ]
        );
    }

    /**
     * Create exception for invalid field value
     */
    public static function invalidFieldValue(string $field, $value, int $rowNumber, array $validValues = []): self
    {
        $safeValue = is_string($value) ? substr($value, 0, 50) : 'invalid';
        $message = "Invalid value for '{$field}' at row {$rowNumber}";
        
        $context = [
            'row_number' => $rowNumber,
            'field' => $field,
            'received' => $safeValue,
        ];

        if (!empty($validValues)) {
            $context['expected'] = implode(', ', array_slice($validValues, 0, 5));
            $context['suggestion'] = "Valid values are: " . implode(', ', $validValues);
        }

        return new self($message, $context);
    }

    /**
     * Create exception for duplicate entry
     */
    public static function duplicateEntry(string $field, string $value, int $rowNumber): self
    {
        return new self(
            "Duplicate value found for '{$field}' at row {$rowNumber}",
            [
                'row_number' => $rowNumber,
                'field' => $field,
                'suggestion' => "Each '{$field}' value must be unique. Please check row {$rowNumber}",
            ]
        );
    }

    /**
     * Create exception for invalid question type
     */
    public static function invalidQuestionType(string $type, int $rowNumber, array $validTypes): self
    {
        return new self(
            "Invalid question type at row {$rowNumber}",
            [
                'row_number' => $rowNumber,
                'field' => 'type',
                'received' => $type,
                'expected' => implode(', ', $validTypes),
                'suggestion' => 'Valid question types are: ' . implode(', ', $validTypes),
            ]
        );
    }

    /**
     * Create exception for missing MCQ options
     */
    public static function missingMCQOptions(int $rowNumber, int $minOptions = 4): self
    {
        return new self(
            "MCQ question at row {$rowNumber} requires at least {$minOptions} options",
            [
                'row_number' => $rowNumber,
                'field' => 'options',
                'suggestion' => "Please provide at least {$minOptions} options for MCQ questions",
            ]
        );
    }

    /**
     * Create exception for missing correct answer
     */
    public static function missingCorrectAnswer(int $rowNumber, string $questionType): self
    {
        $field = $questionType === 'MCQ' ? 'option_is_correct' : 'answer';
        
        return new self(
            "No correct answer specified for question at row {$rowNumber}",
            [
                'row_number' => $rowNumber,
                'field' => $field,
                'suggestion' => $questionType === 'MCQ' 
                    ? "Please specify which option(s) are correct using numbers (e.g., '1' or '1,3')"
                    : "Please provide the correct answer for this fill-in-the-blank question",
            ]
        );
    }

    public function getUserMessage(): string
    {
        $context = $this->getSafeContext();
        $message = $this->userMessage;
        
        if (isset($context['row_number'])) {
            $message .= " at row {$context['row_number']}";
        }
        
        if (isset($context['field'])) {
            $message .= " in the '{$context['field']}' column";
        }
        
        if (isset($context['suggestion'])) {
            $message .= ". " . $context['suggestion'];
        }
        
        return $message;
    }
}