<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\QuestionUpload;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Redis;

class ImportMonitoringService
{
    private const CACHE_PREFIX = 'import_monitoring:';
    private const METRICS_TTL = 3600; // 1 hour
    private const ALERT_THRESHOLD_MEMORY = 512 * 1024 * 1024; // 512MB
    private const ALERT_THRESHOLD_TIME = 300; // 5 minutes
    private const ALERT_THRESHOLD_ERROR_RATE = 0.1; // 10% error rate

    protected array $metrics = [];
    protected ?string $uploadId = null;
    protected float $startTime;
    protected float $lastCheckpoint;
    protected array $checkpoints = [];

    public function __construct(?string $uploadId = null)
    {
        $this->uploadId = $uploadId;
        $this->startTime = microtime(true);
        $this->lastCheckpoint = $this->startTime;
        $this->initializeMetrics();
    }

    /**
     * Initialize metrics structure
     */
    protected function initializeMetrics(): void
    {
        $this->metrics = [
            'upload_id' => $this->uploadId,
            'started_at' => now()->toISOString(),
            'performance' => [
                'memory_usage' => [],
                'processing_rate' => [],
                'db_queries' => [],
                'cpu_usage' => [],
            ],
            'errors' => [
                'by_type' => [],
                'by_row' => [],
                'patterns' => [],
                'rate' => 0,
            ],
            'statistics' => [
                'total_rows' => 0,
                'processed_rows' => 0,
                'successful_imports' => 0,
                'failed_imports' => 0,
                'duplicate_questions' => 0,
                'validation_errors' => 0,
                'processing_errors' => 0,
            ],
            'checkpoints' => [],
            'alerts' => [],
        ];
    }

    /**
     * Record a performance checkpoint
     */
    public function checkpoint(string $name, array $data = []): void
    {
        $currentTime = microtime(true);
        $elapsed = $currentTime - $this->lastCheckpoint;
        $totalElapsed = $currentTime - $this->startTime;

        $checkpoint = [
            'name' => $name,
            'timestamp' => now()->toISOString(),
            'elapsed_ms' => round($elapsed * 1000, 2),
            'total_elapsed_ms' => round($totalElapsed * 1000, 2),
            'memory_usage' => memory_get_usage(true),
            'memory_peak' => memory_get_peak_usage(true),
            'data' => $data,
        ];

        $this->checkpoints[] = $checkpoint;
        $this->lastCheckpoint = $currentTime;

        // Log to performance channel
        Log::channel('performance')->info('Import checkpoint', $checkpoint);

        // Check for performance issues
        $this->checkPerformanceThresholds($checkpoint);
    }

    /**
     * Track memory usage over time
     */
    public function trackMemoryUsage(int $rowsProcessed): void
    {
        $memoryUsage = memory_get_usage(true);
        $memoryPeak = memory_get_peak_usage(true);

        $this->metrics['performance']['memory_usage'][] = [
            'timestamp' => microtime(true),
            'rows_processed' => $rowsProcessed,
            'current' => $memoryUsage,
            'peak' => $memoryPeak,
            'percentage' => $this->getMemoryPercentage(),
        ];

        // Alert if memory usage is too high
        if ($memoryPeak > self::ALERT_THRESHOLD_MEMORY) {
            $this->raiseAlert('high_memory_usage', [
                'current' => $this->formatBytes($memoryUsage),
                'peak' => $this->formatBytes($memoryPeak),
                'threshold' => $this->formatBytes(self::ALERT_THRESHOLD_MEMORY),
                'rows_processed' => $rowsProcessed,
            ]);
        }

        // Log structured data
        Log::channel('csv_import_json')->debug('Memory usage tracked', [
            'upload_id' => $this->uploadId,
            'memory_current' => $memoryUsage,
            'memory_peak' => $memoryPeak,
            'memory_percentage' => $this->getMemoryPercentage(),
            'rows_processed' => $rowsProcessed,
        ]);
    }

    /**
     * Track processing rate
     */
    public function trackProcessingRate(int $rowsProcessed, float $timeElapsed): void
    {
        $rate = $timeElapsed > 0 ? $rowsProcessed / $timeElapsed : 0;

        $this->metrics['performance']['processing_rate'][] = [
            'timestamp' => microtime(true),
            'rows_processed' => $rowsProcessed,
            'time_elapsed' => $timeElapsed,
            'rate_per_second' => round($rate, 2),
            'estimated_completion' => $this->estimateCompletion($rowsProcessed, $rate),
        ];

        // Log performance metrics
        Log::channel('performance')->info('Processing rate', [
            'upload_id' => $this->uploadId,
            'rows_per_second' => round($rate, 2),
            'rows_processed' => $rowsProcessed,
            'time_elapsed' => round($timeElapsed, 2),
        ]);
    }

    /**
     * Track database query performance
     */
    public function trackDatabaseQuery(string $query, float $executionTime, int $affectedRows = 0): void
    {
        $this->metrics['performance']['db_queries'][] = [
            'timestamp' => microtime(true),
            'query_type' => $this->extractQueryType($query),
            'execution_time' => $executionTime,
            'affected_rows' => $affectedRows,
        ];

        // Alert on slow queries
        if ($executionTime > 1.0) { // 1 second threshold
            $this->raiseAlert('slow_query', [
                'query_type' => $this->extractQueryType($query),
                'execution_time' => round($executionTime, 3),
                'affected_rows' => $affectedRows,
            ]);
        }
    }

    /**
     * Track error patterns
     */
    public function trackError(string $errorType, string $message, array $context = []): void
    {
        // Update error counts
        if (!isset($this->metrics['errors']['by_type'][$errorType])) {
            $this->metrics['errors']['by_type'][$errorType] = 0;
        }
        $this->metrics['errors']['by_type'][$errorType]++;

        // Track error patterns
        $pattern = $this->extractErrorPattern($message);
        if (!isset($this->metrics['errors']['patterns'][$pattern])) {
            $this->metrics['errors']['patterns'][$pattern] = [
                'count' => 0,
                'first_seen' => now()->toISOString(),
                'last_seen' => now()->toISOString(),
                'examples' => [],
            ];
        }
        
        $this->metrics['errors']['patterns'][$pattern]['count']++;
        $this->metrics['errors']['patterns'][$pattern]['last_seen'] = now()->toISOString();
        
        // Keep up to 5 examples
        if (count($this->metrics['errors']['patterns'][$pattern]['examples']) < 5) {
            $this->metrics['errors']['patterns'][$pattern]['examples'][] = [
                'message' => substr($message, 0, 200),
                'context' => array_slice($context, 0, 5),
                'timestamp' => now()->toISOString(),
            ];
        }

        // Log to error patterns channel
        Log::channel('error_patterns')->warning('Import error detected', [
            'upload_id' => $this->uploadId,
            'error_type' => $errorType,
            'pattern' => $pattern,
            'message' => $message,
            'context' => $context,
        ]);

        // Check error rate
        $this->checkErrorRate();
    }

    /**
     * Update import statistics
     */
    public function updateStatistics(array $stats): void
    {
        foreach ($stats as $key => $value) {
            if (isset($this->metrics['statistics'][$key])) {
                $this->metrics['statistics'][$key] = $value;
            }
        }

        // Calculate error rate
        if ($this->metrics['statistics']['processed_rows'] > 0) {
            $this->metrics['errors']['rate'] = 
                $this->metrics['statistics']['failed_imports'] / 
                $this->metrics['statistics']['processed_rows'];
        }

        // Cache metrics for dashboard
        $this->cacheMetrics();
    }

    /**
     * Raise an alert
     */
    protected function raiseAlert(string $type, array $data): void
    {
        $alert = [
            'type' => $type,
            'severity' => $this->getAlertSeverity($type),
            'timestamp' => now()->toISOString(),
            'upload_id' => $this->uploadId,
            'data' => $data,
        ];

        $this->metrics['alerts'][] = $alert;

        // Log to alerts channel
        Log::channel('alerts')->critical("Import alert: {$type}", $alert);

        // Send notification if critical
        if ($alert['severity'] === 'critical') {
            $this->sendAlertNotification($alert);
        }
    }

    /**
     * Check performance thresholds
     */
    protected function checkPerformanceThresholds(array $checkpoint): void
    {
        // Check if processing is too slow
        if ($checkpoint['total_elapsed_ms'] > self::ALERT_THRESHOLD_TIME * 1000) {
            $this->raiseAlert('slow_processing', [
                'elapsed_time' => round($checkpoint['total_elapsed_ms'] / 1000, 2),
                'threshold' => self::ALERT_THRESHOLD_TIME,
                'checkpoint' => $checkpoint['name'],
            ]);
        }

        // Check memory usage
        if ($checkpoint['memory_peak'] > self::ALERT_THRESHOLD_MEMORY) {
            $this->raiseAlert('high_memory_usage', [
                'memory_peak' => $this->formatBytes($checkpoint['memory_peak']),
                'threshold' => $this->formatBytes(self::ALERT_THRESHOLD_MEMORY),
                'checkpoint' => $checkpoint['name'],
            ]);
        }
    }

    /**
     * Check error rate and raise alert if needed
     */
    protected function checkErrorRate(): void
    {
        if ($this->metrics['errors']['rate'] > self::ALERT_THRESHOLD_ERROR_RATE) {
            $this->raiseAlert('high_error_rate', [
                'error_rate' => round($this->metrics['errors']['rate'] * 100, 2) . '%',
                'threshold' => (self::ALERT_THRESHOLD_ERROR_RATE * 100) . '%',
                'total_errors' => $this->metrics['statistics']['failed_imports'],
                'processed_rows' => $this->metrics['statistics']['processed_rows'],
            ]);
        }
    }

    /**
     * Cache metrics for dashboard access
     */
    protected function cacheMetrics(): void
    {
        $cacheKey = self::CACHE_PREFIX . $this->uploadId;
        Cache::put($cacheKey, $this->metrics, now()->addSeconds(self::METRICS_TTL));

        // Also update global metrics
        $this->updateGlobalMetrics();
    }

    /**
     * Update global import metrics
     */
    protected function updateGlobalMetrics(): void
    {
        $globalKey = self::CACHE_PREFIX . 'global';
        $globalMetrics = Cache::get($globalKey, [
            'total_imports' => 0,
            'total_rows_processed' => 0,
            'total_errors' => 0,
            'average_processing_time' => 0,
            'last_import' => null,
            'imports_by_hour' => [],
            'errors_by_type' => [],
        ]);

        $globalMetrics['total_imports']++;
        $globalMetrics['total_rows_processed'] += $this->metrics['statistics']['processed_rows'];
        $globalMetrics['total_errors'] += $this->metrics['statistics']['failed_imports'];
        $globalMetrics['last_import'] = now()->toISOString();

        // Track imports by hour
        $hour = now()->format('Y-m-d H:00');
        if (!isset($globalMetrics['imports_by_hour'][$hour])) {
            $globalMetrics['imports_by_hour'][$hour] = 0;
        }
        $globalMetrics['imports_by_hour'][$hour]++;

        // Merge error types
        foreach ($this->metrics['errors']['by_type'] as $type => $count) {
            if (!isset($globalMetrics['errors_by_type'][$type])) {
                $globalMetrics['errors_by_type'][$type] = 0;
            }
            $globalMetrics['errors_by_type'][$type] += $count;
        }

        Cache::put($globalKey, $globalMetrics, now()->addDays(30));
    }

    /**
     * Get metrics for specific upload
     */
    public static function getMetrics(string $uploadId): ?array
    {
        return Cache::get(self::CACHE_PREFIX . $uploadId);
    }

    /**
     * Get global metrics
     */
    public static function getGlobalMetrics(): array
    {
        return Cache::get(self::CACHE_PREFIX . 'global', []);
    }

    /**
     * Extract query type from SQL
     */
    protected function extractQueryType(string $query): string
    {
        $query = strtoupper(trim($query));
        if (str_starts_with($query, 'SELECT')) return 'SELECT';
        if (str_starts_with($query, 'INSERT')) return 'INSERT';
        if (str_starts_with($query, 'UPDATE')) return 'UPDATE';
        if (str_starts_with($query, 'DELETE')) return 'DELETE';
        return 'OTHER';
    }

    /**
     * Extract error pattern from message
     */
    protected function extractErrorPattern(string $message): string
    {
        // Remove numbers and specific identifiers to find patterns
        $pattern = preg_replace('/\d+/', 'N', $message);
        $pattern = preg_replace('/\'[^\']+\'/', "'X'", $pattern);
        $pattern = preg_replace('/"[^"]+"/', '"X"', $pattern);
        
        return substr($pattern, 0, 100);
    }

    /**
     * Get alert severity based on type
     */
    protected function getAlertSeverity(string $type): string
    {
        $criticalTypes = ['high_error_rate', 'system_failure', 'data_corruption'];
        $warningTypes = ['high_memory_usage', 'slow_processing', 'slow_query'];

        if (in_array($type, $criticalTypes)) {
            return 'critical';
        }
        if (in_array($type, $warningTypes)) {
            return 'warning';
        }
        return 'info';
    }

    /**
     * Send alert notification
     */
    protected function sendAlertNotification(array $alert): void
    {
        // This would integrate with your notification system
        // For now, just log it
        Log::channel('alerts')->critical('Critical alert notification', $alert);

        // You could add email, Slack, or other notifications here
        // Example:
        // Mail::to(config('monitoring.alert_email'))
        //     ->send(new ImportAlertMail($alert));
    }

    /**
     * Estimate completion time
     */
    protected function estimateCompletion(int $processed, float $rate): ?string
    {
        if ($rate <= 0 || !isset($this->metrics['statistics']['total_rows'])) {
            return null;
        }

        $remaining = $this->metrics['statistics']['total_rows'] - $processed;
        if ($remaining <= 0) {
            return 'completed';
        }

        $secondsRemaining = $remaining / $rate;
        return now()->addSeconds((int)$secondsRemaining)->diffForHumans();
    }

    /**
     * Get memory usage percentage
     */
    protected function getMemoryPercentage(): float
    {
        $limit = $this->getMemoryLimit();
        if ($limit <= 0) {
            return 0;
        }

        return round((memory_get_usage(true) / $limit) * 100, 2);
    }

    /**
     * Get PHP memory limit in bytes
     */
    protected function getMemoryLimit(): int
    {
        $limit = ini_get('memory_limit');
        if ($limit === '-1') {
            return PHP_INT_MAX;
        }

        $limit = trim($limit);
        $last = strtolower($limit[strlen($limit) - 1]);
        $value = (int)$limit;

        switch ($last) {
            case 'g':
                $value *= 1024;
            case 'm':
                $value *= 1024;
            case 'k':
                $value *= 1024;
        }

        return $value;
    }

    /**
     * Format bytes to human readable
     */
    protected function formatBytes(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $i = 0;
        
        while ($bytes >= 1024 && $i < count($units) - 1) {
            $bytes /= 1024;
            $i++;
        }

        return round($bytes, 2) . ' ' . $units[$i];
    }

    /**
     * Generate import report
     */
    public function generateReport(): array
    {
        return [
            'upload_id' => $this->uploadId,
            'duration' => microtime(true) - $this->startTime,
            'metrics' => $this->metrics,
            'checkpoints' => $this->checkpoints,
            'summary' => [
                'total_rows' => $this->metrics['statistics']['total_rows'],
                'successful_imports' => $this->metrics['statistics']['successful_imports'],
                'failed_imports' => $this->metrics['statistics']['failed_imports'],
                'error_rate' => round($this->metrics['errors']['rate'] * 100, 2) . '%',
                'peak_memory' => $this->formatBytes(memory_get_peak_usage(true)),
                'processing_rate' => $this->calculateAverageRate(),
                'alerts_raised' => count($this->metrics['alerts']),
            ],
        ];
    }

    /**
     * Calculate average processing rate
     */
    protected function calculateAverageRate(): float
    {
        if (empty($this->metrics['performance']['processing_rate'])) {
            return 0;
        }

        $rates = array_column($this->metrics['performance']['processing_rate'], 'rate_per_second');
        return round(array_sum($rates) / count($rates), 2);
    }
}