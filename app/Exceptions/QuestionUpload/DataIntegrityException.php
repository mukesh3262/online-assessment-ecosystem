<?php

declare(strict_types=1);

namespace App\Exceptions\QuestionUpload;

/**
 * Exception for data integrity and database-related errors
 */
class DataIntegrityException extends QuestionUploadException
{
    protected string $userMessage = 'A data integrity error occurred';
    protected string $errorCode = 'DATA_INTEGRITY_ERROR';
    protected string $severity = 'error';

    /**
     * Create exception for subject not found
     */
    public static function subjectNotFound(string $subject, int $rowNumber): self
    {
        return new self(
            "Subject '{$subject}' not found in the system",
            [
                'row_number' => $rowNumber,
                'field' => 'subject',
                'received' => $subject,
                'suggestion' => 'Please use a valid subject name from the system. Contact administrator to add new subjects.',
            ]
        );
    }

    /**
     * Create exception for duplicate question code
     */
    public static function duplicateQuestionCode(string $code, int $rowNumber): self
    {
        return new self(
            "Question code already exists in the database",
            [
                'row_number' => $rowNumber,
                'field' => 'code',
                'suggestion' => "The code '{$code}' is already in use. Please use a different code or leave it empty for auto-generation.",
            ]
        );
    }

    /**
     * Create exception for database connection error
     */
    public static function databaseConnectionError(): self
    {
        return new self(
            'Unable to connect to the database',
            [
                'suggestion' => 'A temporary database issue occurred. Please try again in a few moments.',
            ]
        );
    }

    /**
     * Create exception for transaction failure
     */
    public static function transactionFailed(int $rowNumber): self
    {
        return new self(
            "Failed to save question data at row {$rowNumber}",
            [
                'row_number' => $rowNumber,
                'suggestion' => 'The question could not be saved. Please check your data and try again.',
            ]
        );
    }

    /**
     * Create exception for constraint violation
     */
    public static function constraintViolation(string $constraint, int $rowNumber): self
    {
        // Map common constraints to user-friendly messages
        $constraintMessages = [
            'foreign_key' => 'Referenced data does not exist',
            'unique' => 'This value already exists in the database',
            'not_null' => 'A required value is missing',
            'check' => 'The value does not meet validation requirements',
        ];

        $userConstraint = $constraintMessages[$constraint] ?? 'Data validation failed';

        return new self(
            "Data constraint violation at row {$rowNumber}",
            [
                'row_number' => $rowNumber,
                'suggestion' => $userConstraint . '. Please review your data and ensure all values are valid.',
            ]
        );
    }

    public function getUserMessage(): string
    {
        $message = $this->userMessage;
        $context = $this->getSafeContext();
        
        if (isset($context['row_number'])) {
            $message .= " at row {$context['row_number']}";
        }
        
        if (isset($context['suggestion'])) {
            $message = $context['suggestion'];
        }
        
        return $message;
    }
}