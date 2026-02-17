<?php

declare(strict_types=1);

namespace App\Exceptions\QuestionUpload;

use Exception;

/**
 * Base exception class for question upload errors
 */
abstract class QuestionUploadException extends Exception
{
    protected array $context = [];
    protected string $userMessage = 'An error occurred during file upload';
    protected string $errorCode = 'UPLOAD_ERROR';
    protected string $severity = 'error'; // error, warning, info

    public function __construct(string $message = '', array $context = [], int $code = 0, \Throwable $previous = null)
    {
        $this->context = $context;
        parent::__construct($message ?: $this->userMessage, $code, $previous);
    }

    /**
     * Get sanitized error message for user display
     */
    public function getUserMessage(): string
    {
        return $this->userMessage;
    }

    /**
     * Get error code for categorization
     */
    public function getErrorCode(): string
    {
        return $this->errorCode;
    }

    /**
     * Get error severity level
     */
    public function getSeverity(): string
    {
        return $this->severity;
    }

    /**
     * Get sanitized context data (removes sensitive information)
     */
    public function getSafeContext(): array
    {
        return array_filter($this->context, function ($key) {
            // Only include safe keys for user display
            return in_array($key, ['row_number', 'field', 'expected', 'received', 'suggestion']);
        }, ARRAY_FILTER_USE_KEY);
    }

    /**
     * Get full context for logging (internal use only)
     */
    public function getContext(): array
    {
        return $this->context;
    }

    /**
     * Convert exception to user-friendly array format
     */
    public function toUserArray(): array
    {
        return [
            'code' => $this->getErrorCode(),
            'message' => $this->getUserMessage(),
            'severity' => $this->getSeverity(),
            'context' => $this->getSafeContext(),
        ];
    }
}