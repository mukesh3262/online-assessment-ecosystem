<?php

declare(strict_types=1);

namespace App\Services\QuestionUpload;

use Illuminate\Support\Facades\Log;

/**
 * Service to sanitize error messages and prevent information disclosure
 */
class ErrorSanitizer
{
    /**
     * Patterns that indicate sensitive information
     */
    private const SENSITIVE_PATTERNS = [
        '/SQLSTATE\[.*?\].*?:.*?/i',
        '/SQL.*?syntax.*?error/i',
        '/Column.*?doesn\'t exist/i',
        '/Table.*?doesn\'t exist/i',
        '/Access denied for user/i',
        '/Connection refused/i',
        '/No such file or directory/i',
        '/Permission denied/i',
        '/Fatal error:.*?in.*?on line/i',
        '/Stack trace:/i',
        '/\b(?:\d{1,3}\.){3}\d{1,3}\b/', // IP addresses
        '/\/(?:home|var|usr|etc|opt)\/[\w\/\-\.]+/i', // File paths
        '/[a-zA-Z]:\\\\[\w\\\\]+/i', // Windows paths
        '/"password"\s*:\s*"[^"]+"/i', // Password fields
        '/"api_key"\s*:\s*"[^"]+"/i', // API keys
        '/Bearer\s+[A-Za-z0-9\-._~+\/]+=*/i', // Bearer tokens
    ];

    /**
     * SQL keywords that should be removed from user-facing messages
     */
    private const SQL_KEYWORDS = [
        'SELECT', 'INSERT', 'UPDATE', 'DELETE', 'DROP', 'CREATE', 'ALTER',
        'TRUNCATE', 'EXEC', 'EXECUTE', 'UNION', 'JOIN', 'WHERE', 'FROM',
        'TABLE', 'DATABASE', 'SCHEMA', 'INDEX', 'CONSTRAINT', 'TRIGGER',
        'PROCEDURE', 'FUNCTION', 'VIEW',
    ];

    /**
     * Sanitize an error message for user display
     */
    public function sanitize(string $message): string
    {
        // First, log the original message for debugging
        Log::channel('question_import')->debug('Original error message', [
            'original' => $message,
        ]);

        // Remove sensitive patterns
        $sanitized = $this->removeSensitivePatterns($message);

        // Remove SQL keywords
        $sanitized = $this->removeSQLKeywords($sanitized);

        // Escape HTML to prevent XSS
        $sanitized = $this->escapeHtml($sanitized);

        // Truncate if too long
        $sanitized = $this->truncateMessage($sanitized);

        return $sanitized;
    }

    /**
     * Sanitize error data array
     */
    public function sanitizeArray(array $data): array
    {
        $sanitized = [];

        foreach ($data as $key => $value) {
            // Skip certain keys that might contain sensitive data
            if ($this->isSensitiveKey($key)) {
                continue;
            }

            if (is_string($value)) {
                $sanitized[$key] = $this->sanitize($value);
            } elseif (is_array($value)) {
                $sanitized[$key] = $this->sanitizeArray($value);
            } elseif (is_numeric($value) || is_bool($value) || is_null($value)) {
                $sanitized[$key] = $value;
            } else {
                // Convert objects to safe string representation
                $sanitized[$key] = '[Object]';
            }
        }

        return $sanitized;
    }

    /**
     * Convert system errors to user-friendly messages
     */
    public function getUserFriendlyMessage(\Throwable $exception): string
    {
        $exceptionClass = get_class($exception);
        $message = $exception->getMessage();

        // Map common exceptions to user-friendly messages
        $friendlyMessages = [
            \Illuminate\Database\QueryException::class => 'A database error occurred. Please try again later.',
            \Illuminate\Database\Eloquent\ModelNotFoundException::class => 'The requested data could not be found.',
            \Symfony\Component\HttpKernel\Exception\NotFoundHttpException::class => 'The requested resource was not found.',
            \Illuminate\Auth\AuthenticationException::class => 'Authentication failed. Please log in again.',
            \Illuminate\Auth\Access\AuthorizationException::class => 'You do not have permission to perform this action.',
            \Illuminate\Validation\ValidationException::class => 'The provided data is invalid. Please check your input.',
            \League\Flysystem\FileNotFoundException::class => 'The uploaded file could not be found.',
            \GuzzleHttp\Exception\ConnectException::class => 'Connection error. Please check your internet connection.',
            \GuzzleHttp\Exception\RequestException::class => 'External service error. Please try again later.',
        ];

        // Check for specific exception types
        foreach ($friendlyMessages as $exceptionType => $friendlyMessage) {
            if ($exception instanceof $exceptionType) {
                return $friendlyMessage;
            }
        }

        // Check for specific error patterns in the message
        if (stripos($message, 'duplicate entry') !== false) {
            return 'This data already exists in the system. Please use a different value.';
        }

        if (stripos($message, 'foreign key constraint') !== false) {
            return 'Related data is missing or invalid. Please check your references.';
        }

        if (stripos($message, 'timeout') !== false || stripos($message, 'timed out') !== false) {
            return 'The operation took too long to complete. Please try again with smaller data.';
        }

        if (stripos($message, 'memory') !== false || stripos($message, 'allowed memory size') !== false) {
            return 'The file is too large to process. Please reduce the file size.';
        }

        if (stripos($message, 'permission') !== false || stripos($message, 'access denied') !== false) {
            return 'Permission denied. Please contact your administrator.';
        }

        // Default message
        return 'An unexpected error occurred. Please try again or contact support if the problem persists.';
    }

    /**
     * Remove sensitive patterns from message
     */
    private function removeSensitivePatterns(string $message): string
    {
        foreach (self::SENSITIVE_PATTERNS as $pattern) {
            $message = preg_replace($pattern, '[REDACTED]', $message);
        }

        return $message;
    }

    /**
     * Remove SQL keywords from message
     */
    private function removeSQLKeywords(string $message): string
    {
        foreach (self::SQL_KEYWORDS as $keyword) {
            $pattern = '/\b' . preg_quote($keyword, '/') . '\b/i';
            $message = preg_replace($pattern, '[QUERY]', $message);
        }

        return $message;
    }

    /**
     * Escape HTML to prevent XSS
     */
    private function escapeHtml(string $message): string
    {
        return htmlspecialchars($message, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }

    /**
     * Truncate message if too long
     */
    private function truncateMessage(string $message, int $maxLength = 500): string
    {
        if (strlen($message) > $maxLength) {
            return substr($message, 0, $maxLength) . '...';
        }

        return $message;
    }

    /**
     * Check if a key might contain sensitive data
     */
    private function isSensitiveKey(string $key): bool
    {
        $sensitiveKeys = [
            'password', 'pwd', 'pass', 'secret', 'token', 'api_key', 'apikey',
            'private_key', 'privatekey', 'access_token', 'refresh_token',
            'authorization', 'auth', 'session', 'cookie', 'csrf', 'xsrf',
            'credit_card', 'card_number', 'cvv', 'ssn', 'social_security',
            'bank_account', 'routing_number', 'pin', 'salt', 'hash',
            'trace', 'stack_trace', 'backtrace', 'file', 'line', 'class',
        ];

        $lowerKey = strtolower($key);
        foreach ($sensitiveKeys as $sensitive) {
            if (stripos($lowerKey, $sensitive) !== false) {
                return true;
            }
        }

        return false;
    }

    /**
     * Create a safe error response for API/JSON responses
     */
    public function createSafeErrorResponse(\Throwable $exception, int $rowNumber = null): array
    {
        $response = [
            'success' => false,
            'error' => [
                'message' => $this->getUserFriendlyMessage($exception),
                'code' => $this->getErrorCode($exception),
                'timestamp' => now()->toISOString(),
            ],
        ];

        if ($rowNumber !== null) {
            $response['error']['row'] = $rowNumber;
        }

        // Add request ID for tracking (if available)
        if ($requestId = request()->header('X-Request-Id')) {
            $response['error']['request_id'] = $requestId;
        }

        return $response;
    }

    /**
     * Get error code from exception
     */
    private function getErrorCode(\Throwable $exception): string
    {
        // Map exception types to error codes
        $errorCodes = [
            \Illuminate\Validation\ValidationException::class => 'VALIDATION_ERROR',
            \Illuminate\Database\QueryException::class => 'DATABASE_ERROR',
            \Illuminate\Auth\AuthenticationException::class => 'AUTH_ERROR',
            \Illuminate\Auth\Access\AuthorizationException::class => 'PERMISSION_ERROR',
            \League\Flysystem\FileNotFoundException::class => 'FILE_NOT_FOUND',
        ];

        foreach ($errorCodes as $exceptionType => $code) {
            if ($exception instanceof $exceptionType) {
                return $code;
            }
        }

        return 'GENERAL_ERROR';
    }
}