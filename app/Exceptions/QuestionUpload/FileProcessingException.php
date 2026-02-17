<?php

declare(strict_types=1);

namespace App\Exceptions\QuestionUpload;

/**
 * Exception for file processing errors
 */
class FileProcessingException extends QuestionUploadException
{
    protected string $userMessage = 'Unable to process the uploaded file';
    protected string $errorCode = 'FILE_PROCESSING_ERROR';
    protected string $severity = 'error';

    /**
     * Create exception for file not found
     */
    public static function fileNotFound(string $filename): self
    {
        return new self(
            "Uploaded file not found: {$filename}",
            [
                'suggestion' => 'The file may have been deleted or moved. Please try uploading again.',
            ]
        );
    }

    /**
     * Create exception for invalid file format
     */
    public static function invalidFormat(string $extension, array $allowedFormats): self
    {
        return new self(
            "Invalid file format: {$extension}",
            [
                'received' => $extension,
                'expected' => implode(', ', $allowedFormats),
                'suggestion' => 'Please upload a file in one of these formats: ' . implode(', ', $allowedFormats),
            ]
        );
    }

    /**
     * Create exception for empty file
     */
    public static function emptyFile(): self
    {
        return new self(
            'The uploaded file is empty',
            [
                'suggestion' => 'Please ensure your file contains data before uploading.',
            ]
        );
    }

    /**
     * Create exception for file too large
     */
    public static function fileTooLarge(int $maxSize): self
    {
        $maxSizeMB = round($maxSize / 1024 / 1024, 2);
        return new self(
            "File size exceeds the maximum allowed size of {$maxSizeMB}MB",
            [
                'suggestion' => "Please reduce the file size or split it into smaller files (max {$maxSizeMB}MB).",
            ]
        );
    }

    /**
     * Create exception for corrupted file
     */
    public static function corruptedFile(): self
    {
        return new self(
            'The file appears to be corrupted or unreadable',
            [
                'suggestion' => 'Please check the file and try uploading again. Ensure it opens correctly in Excel or a text editor.',
            ]
        );
    }

    /**
     * Create exception for encoding issues
     */
    public static function encodingError(): self
    {
        return new self(
            'File encoding is not supported',
            [
                'suggestion' => 'Please save your file in UTF-8 encoding and try again.',
            ]
        );
    }

    /**
     * Create exception for missing headers
     */
    public static function missingHeaders(array $requiredHeaders): self
    {
        return new self(
            'Required column headers are missing from the file',
            [
                'expected' => implode(', ', $requiredHeaders),
                'suggestion' => 'Please ensure your file contains these column headers: ' . implode(', ', $requiredHeaders),
            ]
        );
    }

    public function getUserMessage(): string
    {
        $message = $this->userMessage;
        $context = $this->getSafeContext();
        
        if (isset($context['suggestion'])) {
            $message .= '. ' . $context['suggestion'];
        }
        
        return $message;
    }
}