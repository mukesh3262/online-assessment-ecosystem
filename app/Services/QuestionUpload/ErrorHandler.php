<?php

declare(strict_types=1);

namespace App\Services\QuestionUpload;

use App\Exceptions\QuestionUpload\DataIntegrityException;
use App\Exceptions\QuestionUpload\FileProcessingException;
use App\Exceptions\QuestionUpload\QuestionUploadException;
use App\Exceptions\QuestionUpload\ValidationException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException as LaravelValidationException;
use League\Flysystem\FileNotFoundException;
use Maatwebsite\Excel\Validators\ValidationException as ExcelValidationException;

/**
 * Centralized error handler for question uploads
 */
class ErrorHandler
{
    private ErrorSanitizer $sanitizer;
    private array $errorLog = [];
    private array $warningLog = [];

    public function __construct()
    {
        $this->sanitizer = new ErrorSanitizer();
    }

    /**
     * Handle and transform exceptions into user-friendly errors
     */
    public function handle(\Throwable $exception, int $rowNumber = null, array $rowData = []): array
    {
        // Log the original exception for debugging
        $this->logException($exception, $rowNumber, $rowData);

        // Transform to custom exception if needed
        $customException = $this->transformException($exception, $rowNumber, $rowData);

        // Create user-friendly error response
        return $this->createErrorResponse($customException, $rowNumber);
    }

    /**
     * Transform generic exceptions to custom upload exceptions
     */
    private function transformException(\Throwable $exception, int $rowNumber = null, array $rowData = []): QuestionUploadException
    {
        // If already a custom exception, return it
        if ($exception instanceof QuestionUploadException) {
            return $exception;
        }

        // Handle Laravel validation exceptions
        if ($exception instanceof LaravelValidationException) {
            return $this->handleLaravelValidation($exception, $rowNumber);
        }

        // Handle Excel validation exceptions
        if ($exception instanceof ExcelValidationException) {
            return $this->handleExcelValidation($exception);
        }

        // Handle database exceptions
        if ($exception instanceof QueryException) {
            return $this->handleDatabaseException($exception, $rowNumber, $rowData);
        }

        // Handle file exceptions
        if ($exception instanceof FileNotFoundException) {
            return FileProcessingException::fileNotFound($exception->getMessage());
        }

        // Analyze the error message to determine the type
        return $this->analyzeErrorMessage($exception->getMessage(), $rowNumber, $rowData);
    }

    /**
     * Handle Laravel validation exceptions
     */
    private function handleLaravelValidation(LaravelValidationException $exception, int $rowNumber = null): ValidationException
    {
        $errors = $exception->errors();
        $firstError = reset($errors);
        $field = key($errors);

        if (is_array($firstError)) {
            $message = $firstError[0] ?? 'Validation failed';
        } else {
            $message = $firstError;
        }

        return ValidationException::invalidFieldValue($field, '', $rowNumber ?? 0);
    }

    /**
     * Handle Excel validation exceptions
     */
    private function handleExcelValidation(ExcelValidationException $exception): ValidationException
    {
        $failures = $exception->failures();
        if (empty($failures)) {
            return new ValidationException('Validation failed');
        }

        $firstFailure = $failures[0];
        $rowNumber = $firstFailure->row();
        $attribute = $firstFailure->attribute();
        $errors = $firstFailure->errors();
        $message = $errors[0] ?? 'Validation failed';

        // Check for specific validation rules
        if (stripos($message, 'required') !== false) {
            return ValidationException::missingRequiredField($attribute, $rowNumber);
        }

        if (stripos($message, 'unique') !== false || stripos($message, 'duplicate') !== false) {
            $value = $firstFailure->values()[$attribute] ?? '';
            return ValidationException::duplicateEntry($attribute, $value, $rowNumber);
        }

        if (stripos($message, 'in:') !== false || stripos($message, 'valid') !== false) {
            $value = $firstFailure->values()[$attribute] ?? '';
            return ValidationException::invalidFieldValue($attribute, $value, $rowNumber);
        }

        return new ValidationException($message, ['row_number' => $rowNumber, 'field' => $attribute]);
    }

    /**
     * Handle database exceptions
     */
    private function handleDatabaseException(QueryException $exception, int $rowNumber = null, array $rowData = []): DataIntegrityException
    {
        $message = $exception->getMessage();
        
        // Check for duplicate entry
        if (stripos($message, 'duplicate entry') !== false) {
            if (preg_match("/Duplicate entry '([^']+)' for key '([^']+)'/i", $message, $matches)) {
                $value = $matches[1];
                $field = $this->extractFieldFromKey($matches[2]);
                
                if ($field === 'code') {
                    return DataIntegrityException::duplicateQuestionCode($value, $rowNumber ?? 0);
                }
            }
        }

        // Check for foreign key constraint
        if (stripos($message, 'foreign key constraint') !== false) {
            if (isset($rowData['subject'])) {
                return DataIntegrityException::subjectNotFound($rowData['subject'], $rowNumber ?? 0);
            }
            return DataIntegrityException::constraintViolation('foreign_key', $rowNumber ?? 0);
        }

        // Check for not null constraint
        if (stripos($message, 'cannot be null') !== false) {
            return DataIntegrityException::constraintViolation('not_null', $rowNumber ?? 0);
        }

        // Check for connection issues
        if (stripos($message, 'connection') !== false || stripos($message, 'refused') !== false) {
            return DataIntegrityException::databaseConnectionError();
        }

        // Default database error
        return DataIntegrityException::transactionFailed($rowNumber ?? 0);
    }

    /**
     * Analyze error message to determine exception type
     */
    private function analyzeErrorMessage(string $message, int $rowNumber = null, array $rowData = []): QuestionUploadException
    {
        $lowerMessage = strtolower($message);

        // File-related errors
        if (stripos($lowerMessage, 'file') !== false) {
            if (stripos($lowerMessage, 'not found') !== false) {
                return FileProcessingException::fileNotFound('upload file');
            }
            if (stripos($lowerMessage, 'empty') !== false) {
                return FileProcessingException::emptyFile();
            }
            if (stripos($lowerMessage, 'corrupt') !== false) {
                return FileProcessingException::corruptedFile();
            }
            if (stripos($lowerMessage, 'encoding') !== false) {
                return FileProcessingException::encodingError();
            }
        }

        // Validation errors
        if (stripos($lowerMessage, 'required') !== false) {
            if (preg_match("/field '([^']+)'/i", $message, $matches)) {
                return ValidationException::missingRequiredField($matches[1], $rowNumber ?? 0);
            }
        }

        if (stripos($lowerMessage, 'invalid') !== false) {
            if (preg_match("/field '([^']+)'/i", $message, $matches)) {
                return ValidationException::invalidFieldValue($matches[1], '', $rowNumber ?? 0);
            }
        }

        if (stripos($lowerMessage, 'mcq') !== false && stripos($lowerMessage, 'option') !== false) {
            return ValidationException::missingMCQOptions($rowNumber ?? 0);
        }

        if (stripos($lowerMessage, 'correct') !== false && stripos($lowerMessage, 'answer') !== false) {
            $type = isset($rowData['type']) ? $rowData['type'] : 'MCQ';
            return ValidationException::missingCorrectAnswer($rowNumber ?? 0, $type);
        }

        // Data integrity errors
        if (stripos($lowerMessage, 'subject') !== false && stripos($lowerMessage, 'not found') !== false) {
            $subject = $rowData['subject'] ?? 'unknown';
            return DataIntegrityException::subjectNotFound($subject, $rowNumber ?? 0);
        }

        if (stripos($lowerMessage, 'duplicate') !== false && stripos($lowerMessage, 'code') !== false) {
            $code = $rowData['code'] ?? '';
            return DataIntegrityException::duplicateQuestionCode($code, $rowNumber ?? 0);
        }

        // Default validation error
        return new ValidationException($this->sanitizer->sanitize($message), ['row_number' => $rowNumber]);
    }

    /**
     * Extract field name from database key
     */
    private function extractFieldFromKey(string $key): string
    {
        // Remove table prefix and index suffixes
        $field = preg_replace('/^[^_]+_/', '', $key);
        $field = preg_replace('/_unique$/', '', $field);
        $field = preg_replace('/_index$/', '', $field);
        
        return $field;
    }

    /**
     * Create user-friendly error response
     */
    private function createErrorResponse(QuestionUploadException $exception, int $rowNumber = null): array
    {
        $response = $exception->toUserArray();
        
        if ($rowNumber !== null && !isset($response['context']['row_number'])) {
            $response['context']['row_number'] = $rowNumber;
        }

        // Add to error log for summary
        $this->errorLog[] = $response;

        return $response;
    }

    /**
     * Log exception for debugging
     */
    private function logException(\Throwable $exception, int $rowNumber = null, array $rowData = []): void
    {
        $context = [
            'exception' => get_class($exception),
            'message' => $exception->getMessage(),
            'file' => $exception->getFile(),
            'line' => $exception->getLine(),
        ];

        if ($rowNumber !== null) {
            $context['row_number'] = $rowNumber;
        }

        if (!empty($rowData)) {
            // Only log safe fields
            $safeFields = ['type', 'subject', 'tags'];
            $context['row_data'] = array_intersect_key($rowData, array_flip($safeFields));
        }

        Log::channel('question_import')->error('Question upload error', $context);
    }

    /**
     * Add warning (non-fatal issue)
     */
    public function addWarning(string $message, int $rowNumber = null, array $context = []): void
    {
        $warning = [
            'message' => $this->sanitizer->sanitize($message),
            'severity' => 'warning',
            'timestamp' => now()->toISOString(),
        ];

        if ($rowNumber !== null) {
            $warning['row_number'] = $rowNumber;
        }

        if (!empty($context)) {
            $warning['context'] = $this->sanitizer->sanitizeArray($context);
        }

        $this->warningLog[] = $warning;

        Log::channel('question_import')->warning('Question upload warning', $warning);
    }

    /**
     * Get error summary
     */
    public function getErrorSummary(): array
    {
        return [
            'total_errors' => count($this->errorLog),
            'total_warnings' => count($this->warningLog),
            'errors' => array_slice($this->errorLog, 0, 10), // Return first 10 errors
            'warnings' => array_slice($this->warningLog, 0, 10), // Return first 10 warnings
            'error_breakdown' => $this->getErrorBreakdown(),
        ];
    }

    /**
     * Get breakdown of errors by type
     */
    private function getErrorBreakdown(): array
    {
        $breakdown = [];
        
        foreach ($this->errorLog as $error) {
            $code = $error['code'] ?? 'UNKNOWN';
            if (!isset($breakdown[$code])) {
                $breakdown[$code] = 0;
            }
            $breakdown[$code]++;
        }

        return $breakdown;
    }

    /**
     * Clear error logs
     */
    public function clearLogs(): void
    {
        $this->errorLog = [];
        $this->warningLog = [];
    }
}