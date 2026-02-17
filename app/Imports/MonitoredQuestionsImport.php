<?php

declare(strict_types=1);

namespace App\Imports;

use App\Services\ImportMonitoringService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Maatwebsite\Excel\Row;
use Throwable;

class MonitoredQuestionsImport extends QuestionsImport
{
    protected ImportMonitoringService $monitor;
    protected array $dbQueryTimes = [];
    protected int $batchNumber = 0;

    public function __construct($uploadId = null, $progressKey = null)
    {
        parent::__construct($uploadId, $progressKey);
        
        // Initialize monitoring service
        $this->monitor = new ImportMonitoringService($uploadId);
        
        // Enable query logging for monitoring
        $this->enableQueryMonitoring();
        
        // Log import start with structured data
        Log::channel('csv_import_json')->info('Import started', [
            'upload_id' => $uploadId,
            'progress_key' => $progressKey,
            'memory_limit' => ini_get('memory_limit'),
            'max_execution_time' => ini_get('max_execution_time'),
            'chunk_size' => $this->chunkSize(),
            'buffer_size' => $this->bufferSize,
        ]);
    }

    /**
     * Process each row with monitoring
     */
    public function onRow(Row $currentRow)
    {
        $rowNumber = $currentRow->getIndex();
        
        try {
            // Track memory before processing
            $this->monitor->trackMemoryUsage($this->stats['processed_rows']);
            
            // Create checkpoint for row processing
            $this->monitor->checkpoint("row_{$rowNumber}_start", [
                'row_number' => $rowNumber,
                'processed_count' => $this->stats['processed_rows'],
            ]);
            
            // Process the row using parent implementation
            parent::onRow($currentRow);
            
            // Track successful processing
            $this->monitor->checkpoint("row_{$rowNumber}_complete", [
                'row_number' => $rowNumber,
                'success' => true,
            ]);
            
            // Update monitoring statistics
            $this->updateMonitoringStats();
            
            // Track processing rate every 10 rows
            if ($this->stats['processed_rows'] % 10 === 0) {
                $elapsed = microtime(true) - $this->stats['start_time']->timestamp;
                $this->monitor->trackProcessingRate($this->stats['processed_rows'], $elapsed);
            }
            
        } catch (Throwable $e) {
            // Track error in monitoring
            $this->monitor->trackError(
                get_class($e),
                $e->getMessage(),
                [
                    'row_number' => $rowNumber,
                    'row_data' => $currentRow->toArray(),
                    'trace' => array_slice($e->getTrace(), 0, 5),
                ]
            );
            
            // Re-throw to let parent handle it
            throw $e;
        }
    }

    /**
     * Process batch with monitoring
     */
    protected function processBatch(): void
    {
        if (empty($this->rowBuffer)) {
            return;
        }
        
        $this->batchNumber++;
        $batchSize = count($this->rowBuffer);
        
        // Monitor batch processing
        $this->monitor->checkpoint("batch_{$this->batchNumber}_start", [
            'batch_number' => $this->batchNumber,
            'batch_size' => $batchSize,
        ]);
        
        $batchStartTime = microtime(true);
        
        try {
            // Process batch using parent implementation
            parent::processBatch();
            
            $batchTime = microtime(true) - $batchStartTime;
            
            // Track batch completion
            $this->monitor->checkpoint("batch_{$this->batchNumber}_complete", [
                'batch_number' => $this->batchNumber,
                'batch_size' => $batchSize,
                'processing_time' => round($batchTime * 1000, 2),
                'rate_per_second' => $batchSize / $batchTime,
            ]);
            
            // Log batch performance
            Log::channel('performance')->info('Batch processed', [
                'upload_id' => $this->uploadId,
                'batch_number' => $this->batchNumber,
                'batch_size' => $batchSize,
                'processing_time_ms' => round($batchTime * 1000, 2),
                'rows_per_second' => round($batchSize / $batchTime, 2),
            ]);
            
        } catch (Throwable $e) {
            // Track batch error
            $this->monitor->trackError('batch_processing_error', $e->getMessage(), [
                'batch_number' => $this->batchNumber,
                'batch_size' => $batchSize,
            ]);
            
            throw $e;
        }
    }

    /**
     * Handle row error with enhanced monitoring
     */
    protected function handleRowError(Throwable $e, $row, $rowNumber): void
    {
        // Call parent error handling
        parent::handleRowError($e, $row, $rowNumber);
        
        // Enhanced error tracking
        $errorType = $this->categorizeError($e);
        
        // Track in monitoring service
        $this->monitor->trackError($errorType, $e->getMessage(), [
            'row_number' => $rowNumber,
            'error_class' => get_class($e),
            'row_preview' => array_slice($row, 0, 5),
        ]);
        
        // Log structured error data
        Log::channel('csv_import_json')->warning('Import row error', [
            'upload_id' => $this->uploadId,
            'row_number' => $rowNumber,
            'error_type' => $errorType,
            'error_message' => $e->getMessage(),
            'error_class' => get_class($e),
            'row_data' => array_intersect_key($row, array_flip(['type', 'subject', 'question'])),
            'stack_trace' => array_slice($e->getTrace(), 0, 3),
        ]);
    }

    /**
     * Categorize error for pattern detection
     */
    protected function categorizeError(Throwable $e): string
    {
        $message = strtolower($e->getMessage());
        
        if (str_contains($message, 'validation')) {
            return 'validation_error';
        }
        if (str_contains($message, 'duplicate')) {
            return 'duplicate_error';
        }
        if (str_contains($message, 'database') || str_contains($message, 'sql')) {
            return 'database_error';
        }
        if (str_contains($message, 'subject')) {
            return 'subject_error';
        }
        if (str_contains($message, 'option')) {
            return 'option_error';
        }
        if (str_contains($message, 'memory') || str_contains($message, 'allowed memory')) {
            return 'memory_error';
        }
        if (str_contains($message, 'timeout') || str_contains($message, 'execution time')) {
            return 'timeout_error';
        }
        
        return 'general_error';
    }

    /**
     * Update monitoring statistics
     */
    protected function updateMonitoringStats(): void
    {
        $this->monitor->updateStatistics([
            'total_rows' => $this->stats['total_rows'],
            'processed_rows' => $this->stats['processed_rows'],
            'successful_imports' => $this->stats['successful_imports'],
            'failed_imports' => $this->stats['total_errors'],
            'duplicate_questions' => $this->stats['duplicate_questions'],
            'validation_errors' => count(array_filter($this->stats['errors'], function($error) {
                return str_contains(strtolower($error['message'] ?? ''), 'validation');
            })),
            'processing_errors' => count(array_filter($this->stats['errors'], function($error) {
                return !str_contains(strtolower($error['message'] ?? ''), 'validation');
            })),
        ]);
    }

    /**
     * Enable database query monitoring
     */
    protected function enableQueryMonitoring(): void
    {
        DB::listen(function ($query) {
            // Track database queries
            $this->monitor->trackDatabaseQuery(
                $query->sql,
                $query->time / 1000, // Convert to seconds
                0 // Affected rows not available in listener
            );
            
            // Log slow queries
            if ($query->time > 1000) { // Over 1 second
                Log::channel('performance')->warning('Slow query detected', [
                    'upload_id' => $this->uploadId,
                    'sql' => $query->sql,
                    'bindings' => $query->bindings,
                    'time_ms' => $query->time,
                ]);
            }
        });
    }

    /**
     * Track question statistics with monitoring
     */
    protected function trackQuestionStats($row, $action = 'new'): void
    {
        parent::trackQuestionStats($row, $action);
        
        // Log question type distribution
        if ($this->stats['processed_rows'] % 50 === 0) {
            Log::channel('csv_import_json')->info('Question type distribution', [
                'upload_id' => $this->uploadId,
                'distribution' => $this->stats['question_types'],
                'subjects' => $this->stats['subjects_breakdown'],
                'tags_count' => count($this->stats['tags_summary']),
            ]);
        }
    }

    /**
     * Update progress with enhanced monitoring
     */
    protected function updateProgress(): void
    {
        parent::updateProgress();
        
        // Add monitoring data to progress
        if ($this->progressKey) {
            $progressData = \Illuminate\Support\Facades\Cache::get($this->progressKey, []);
            
            // Add monitoring metrics
            $metrics = $this->monitor->getMetrics($this->uploadId);
            if ($metrics) {
                $progressData['monitoring'] = [
                    'memory_usage' => memory_get_usage(true),
                    'memory_peak' => memory_get_peak_usage(true),
                    'processing_rate' => $metrics['performance']['processing_rate'][count($metrics['performance']['processing_rate']) - 1] ?? null,
                    'error_rate' => round($metrics['errors']['rate'] * 100, 2),
                    'alerts' => count($metrics['alerts']),
                ];
            }
            
            \Illuminate\Support\Facades\Cache::put($this->progressKey, $progressData, now()->addMinutes(60));
        }
    }

    /**
     * Destructor with final monitoring report
     */
    public function __destruct()
    {
        // Process remaining buffer
        if (!empty($this->rowBuffer)) {
            $this->processBatch();
        }
        
        // Generate final report
        $report = $this->monitor->generateReport();
        
        // Log final import summary
        Log::channel('csv_import_json')->info('Import completed', [
            'upload_id' => $this->uploadId,
            'report' => $report['summary'],
            'duration_seconds' => round($report['duration'], 2),
            'checkpoints_count' => count($report['checkpoints']),
            'alerts_raised' => $report['summary']['alerts_raised'],
        ]);
        
        // Store report in database if upload record exists
        if ($this->uploadId) {
            try {
                $upload = \App\Models\QuestionUpload::where('uuid', $this->uploadId)->first();
                if ($upload) {
                    $upload->update([
                        'statistics' => array_merge(
                            $upload->statistics ?? [],
                            [
                                'monitoring_report' => $report,
                                'performance_metrics' => [
                                    'peak_memory' => $report['summary']['peak_memory'],
                                    'processing_rate' => $report['summary']['processing_rate'],
                                    'error_rate' => $report['summary']['error_rate'],
                                    'duration_seconds' => round($report['duration'], 2),
                                ],
                            ]
                        ),
                    ]);
                }
            } catch (Throwable $e) {
                Log::error('Failed to save monitoring report', [
                    'upload_id' => $this->uploadId,
                    'error' => $e->getMessage(),
                ]);
            }
        }
        
        // Call parent destructor
        parent::__destruct();
    }
}