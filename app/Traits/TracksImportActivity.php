<?php

declare(strict_types=1);

namespace App\Traits;

use Illuminate\Support\Facades\Log;
use Spatie\Activitylog\Facades\CauserResolver;

trait TracksImportActivity
{
    /**
     * Log import activity to Spatie Activity Log
     */
    protected function logImportActivity(string $description, array $properties = []): void
    {
        try {
            // Set the causer based on authentication context
            $causer = auth()->user() ?? auth('admin')->user();
            
            activity('csv_import')
                ->causedBy($causer)
                ->withProperties(array_merge([
                    'upload_id' => $this->uploadId ?? null,
                    'timestamp' => now()->toISOString(),
                    'memory_usage' => memory_get_usage(true),
                    'processed_rows' => $this->stats['processed_rows'] ?? 0,
                ], $properties))
                ->log($description);
                
            // Also log to user activity channel for analytics
            Log::channel('user_activity')->info($description, [
                'user_id' => $causer?->id,
                'user_type' => $causer ? get_class($causer) : 'system',
                'action' => 'csv_import',
                'upload_id' => $this->uploadId ?? null,
                'properties' => $properties,
            ]);
        } catch (\Exception $e) {
            // Don't let activity logging errors break the import
            Log::warning('Failed to log import activity', [
                'error' => $e->getMessage(),
                'description' => $description,
            ]);
        }
    }

    /**
     * Log import start activity
     */
    protected function logImportStart(array $metadata = []): void
    {
        $this->logImportActivity('CSV import started', array_merge([
            'file_name' => $metadata['file_name'] ?? 'unknown',
            'file_size' => $metadata['file_size'] ?? 0,
            'expected_rows' => $metadata['expected_rows'] ?? 0,
            'chunk_size' => $this->chunkSize(),
            'started_at' => now()->toISOString(),
        ], $metadata));
    }

    /**
     * Log import progress milestone
     */
    protected function logImportMilestone(int $milestone): void
    {
        $this->logImportActivity("Import reached {$milestone} rows", [
            'milestone' => $milestone,
            'successful_imports' => $this->stats['successful_imports'] ?? 0,
            'errors' => $this->stats['total_errors'] ?? 0,
            'duplicates' => $this->stats['duplicate_questions'] ?? 0,
            'elapsed_time' => $this->getElapsedTime(),
            'memory_peak' => memory_get_peak_usage(true),
        ]);
    }

    /**
     * Log import completion
     */
    protected function logImportComplete(): void
    {
        $this->logImportActivity('CSV import completed', [
            'total_rows' => $this->stats['total_rows'] ?? 0,
            'processed_rows' => $this->stats['processed_rows'] ?? 0,
            'successful_imports' => $this->stats['successful_imports'] ?? 0,
            'failed_imports' => $this->stats['total_errors'] ?? 0,
            'duplicate_questions' => $this->stats['duplicate_questions'] ?? 0,
            'updated_questions' => $this->stats['updated_questions'] ?? 0,
            'duration_seconds' => $this->getElapsedTime(),
            'completed_at' => now()->toISOString(),
            'question_types' => $this->stats['question_types'] ?? [],
            'subjects_breakdown' => $this->stats['subjects_breakdown'] ?? [],
        ]);
    }

    /**
     * Log import error
     */
    protected function logImportError(string $errorType, string $message, array $context = []): void
    {
        $this->logImportActivity("Import error: {$errorType}", array_merge([
            'error_type' => $errorType,
            'error_message' => $message,
            'row_number' => $context['row_number'] ?? null,
            'total_errors' => $this->stats['total_errors'] ?? 0,
        ], $context));
    }

    /**
     * Log user action during import
     */
    protected function logUserAction(string $action, array $data = []): void
    {
        $this->logImportActivity("User action: {$action}", array_merge([
            'action_type' => $action,
            'user_agent' => request()->userAgent(),
            'ip_address' => request()->ip(),
        ], $data));
    }

    /**
     * Get elapsed time in seconds
     */
    protected function getElapsedTime(): float
    {
        if (!isset($this->stats['start_time'])) {
            return 0;
        }
        
        return round(now()->diffInSeconds($this->stats['start_time']), 2);
    }
}