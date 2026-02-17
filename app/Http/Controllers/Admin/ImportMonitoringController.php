<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\QuestionUpload;
use App\Services\ImportMonitoringService;
use App\Services\ErrorPatternDetector;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Inertia\Response as InertiaResponse;
use Carbon\Carbon;

class ImportMonitoringController extends Controller
{
    /**
     * Display monitoring dashboard
     */
    public function index(Request $request): InertiaResponse
    {
        $this->authorize('monitoring view');
        
        // Get time range for metrics
        $timeRange = $request->get('range', '24h');
        $startTime = $this->getStartTime($timeRange);
        
        // Collect all monitoring data
        $data = [
            'overview' => $this->getOverviewMetrics($startTime),
            'performance' => $this->getPerformanceMetrics($startTime),
            'errors' => $this->getErrorMetrics($startTime),
            'recent_imports' => $this->getRecentImports(),
            'system_health' => $this->getSystemHealth(),
            'alerts' => $this->getActiveAlerts(),
            'user_activity' => $this->getUserActivityMetrics($startTime),
            'charts' => $this->getChartData($startTime),
        ];
        
        return inertia('Admin/Monitoring/Dashboard', [
            'metrics' => $data,
            'timeRange' => $timeRange,
            'lastUpdated' => now()->toISOString(),
        ]);
    }
    
    /**
     * Get detailed metrics for a specific import
     */
    public function show(string $uploadId): InertiaResponse
    {
        $this->authorize('monitoring view');
        
        $upload = QuestionUpload::where('uuid', $uploadId)->firstOrFail();
        $metrics = ImportMonitoringService::getMetrics($uploadId);
        
        // Get detailed statistics
        $data = [
            'upload' => $upload,
            'metrics' => $metrics,
            'timeline' => $this->getImportTimeline($uploadId),
            'error_analysis' => $this->getImportErrorAnalysis($uploadId),
            'performance_breakdown' => $this->getPerformanceBreakdown($metrics),
        ];
        
        return inertia('Admin/Monitoring/ImportDetail', $data);
    }
    
    /**
     * Get real-time metrics via API
     */
    public function realtime(Request $request)
    {
        $this->authorize('monitoring view');
        
        $uploadId = $request->get('upload_id');
        
        if ($uploadId) {
            $metrics = ImportMonitoringService::getMetrics($uploadId);
            $progress = Cache::get("import_progress:{$uploadId}");
            
            return response()->json([
                'metrics' => $metrics,
                'progress' => $progress,
                'timestamp' => now()->toISOString(),
            ]);
        }
        
        // Return global real-time metrics
        return response()->json([
            'active_imports' => $this->getActiveImports(),
            'system_metrics' => $this->getSystemMetrics(),
            'recent_errors' => $this->getRecentErrors(5),
            'timestamp' => now()->toISOString(),
        ]);
    }
    
    /**
     * Get overview metrics
     */
    protected function getOverviewMetrics(Carbon $startTime): array
    {
        $uploads = QuestionUpload::where('created_at', '>=', $startTime)->get();
        
        return [
            'total_imports' => $uploads->count(),
            'successful_imports' => $uploads->where('status', QuestionUpload::STATUS_UPLOADED)->count(),
            'failed_imports' => $uploads->where('status', QuestionUpload::STATUS_FAILED)->count(),
            'in_progress' => $uploads->where('status', QuestionUpload::STATUS_UPLOADING)->count(),
            'total_rows_processed' => $uploads->sum(function($upload) {
                return $upload->statistics['processed_rows'] ?? 0;
            }),
            'total_questions_imported' => $uploads->sum(function($upload) {
                return $upload->statistics['successful_imports'] ?? 0;
            }),
            'average_processing_time' => $this->calculateAverageProcessingTime($uploads),
            'success_rate' => $uploads->count() > 0 
                ? round(($uploads->where('status', QuestionUpload::STATUS_UPLOADED)->count() / $uploads->count()) * 100, 2)
                : 0,
        ];
    }
    
    /**
     * Get performance metrics
     */
    protected function getPerformanceMetrics(Carbon $startTime): array
    {
        $uploads = QuestionUpload::where('created_at', '>=', $startTime)
            ->whereNotNull('statistics')
            ->get();
        
        $metrics = [
            'average_memory_usage' => 0,
            'peak_memory_usage' => 0,
            'average_processing_rate' => 0,
            'fastest_import' => null,
            'slowest_import' => null,
            'memory_trends' => [],
            'processing_rates' => [],
        ];
        
        if ($uploads->isEmpty()) {
            return $metrics;
        }
        
        $memoryUsages = [];
        $processingRates = [];
        $importTimes = [];
        
        foreach ($uploads as $upload) {
            $stats = $upload->statistics;
            
            if (isset($stats['monitoring_report'])) {
                $report = $stats['monitoring_report'];
                
                // Memory metrics
                if (isset($report['summary']['peak_memory'])) {
                    $memoryValue = $this->parseMemoryString($report['summary']['peak_memory']);
                    $memoryUsages[] = $memoryValue;
                    $metrics['peak_memory_usage'] = max($metrics['peak_memory_usage'], $memoryValue);
                }
                
                // Processing rate
                if (isset($report['summary']['processing_rate'])) {
                    $processingRates[] = $report['summary']['processing_rate'];
                }
                
                // Import duration
                if (isset($report['duration'])) {
                    $importTimes[] = [
                        'upload_id' => $upload->uuid,
                        'name' => $upload->name,
                        'duration' => $report['duration'],
                    ];
                }
            }
        }
        
        if (!empty($memoryUsages)) {
            $metrics['average_memory_usage'] = $this->formatBytes(array_sum($memoryUsages) / count($memoryUsages));
            $metrics['peak_memory_usage'] = $this->formatBytes($metrics['peak_memory_usage']);
        }
        
        if (!empty($processingRates)) {
            $metrics['average_processing_rate'] = round(array_sum($processingRates) / count($processingRates), 2);
        }
        
        if (!empty($importTimes)) {
            usort($importTimes, fn($a, $b) => $a['duration'] <=> $b['duration']);
            $metrics['fastest_import'] = $importTimes[0];
            $metrics['slowest_import'] = end($importTimes);
        }
        
        return $metrics;
    }
    
    /**
     * Get error metrics
     */
    protected function getErrorMetrics(Carbon $startTime): array
    {
        $detector = new ErrorPatternDetector();
        $patterns = $detector->getPatternStatistics();
        
        $uploads = QuestionUpload::where('created_at', '>=', $startTime)->get();
        
        $totalErrors = 0;
        $errorsByType = [];
        $commonErrors = [];
        
        foreach ($uploads as $upload) {
            if (isset($upload->statistics['total_errors'])) {
                $totalErrors += $upload->statistics['total_errors'];
            }
            
            if (isset($upload->statistics['detailed_errors'])) {
                foreach ($upload->statistics['detailed_errors'] as $error) {
                    $type = $error['attribute'] ?? 'unknown';
                    if (!isset($errorsByType[$type])) {
                        $errorsByType[$type] = 0;
                    }
                    $errorsByType[$type]++;
                    
                    // Track common error messages
                    $message = $error['message'] ?? '';
                    if (!isset($commonErrors[$message])) {
                        $commonErrors[$message] = 0;
                    }
                    $commonErrors[$message]++;
                }
            }
        }
        
        // Sort common errors by frequency
        arsort($commonErrors);
        $topErrors = array_slice($commonErrors, 0, 5, true);
        
        return [
            'total_errors' => $totalErrors,
            'error_rate' => $uploads->count() > 0 
                ? round(($totalErrors / $uploads->sum(fn($u) => $u->statistics['processed_rows'] ?? 1)) * 100, 2)
                : 0,
            'errors_by_type' => $errorsByType,
            'top_errors' => array_map(fn($count, $message) => [
                'message' => substr($message, 0, 100),
                'count' => $count,
            ], $topErrors, array_keys($topErrors)),
            'pattern_statistics' => $patterns,
        ];
    }
    
    /**
     * Get recent imports
     */
    protected function getRecentImports(): array
    {
        return QuestionUpload::with('uploadedBy')
            ->latest()
            ->limit(10)
            ->get()
            ->map(function ($upload) {
                return [
                    'id' => $upload->uuid,
                    'name' => $upload->name,
                    'status' => $upload->status,
                    'uploaded_by' => $upload->uploadedBy?->name ?? 'System',
                    'started_at' => $upload->started_at?->toISOString(),
                    'completed_at' => $upload->completed_at?->toISOString(),
                    'rows_processed' => $upload->statistics['processed_rows'] ?? 0,
                    'success_count' => $upload->statistics['successful_imports'] ?? 0,
                    'error_count' => $upload->statistics['total_errors'] ?? 0,
                ];
            })
            ->toArray();
    }
    
    /**
     * Get system health metrics
     */
    protected function getSystemHealth(): array
    {
        return [
            'disk_usage' => $this->getDiskUsage(),
            'memory_status' => $this->getMemoryStatus(),
            'database_status' => $this->getDatabaseStatus(),
            'queue_status' => $this->getQueueStatus(),
            'log_sizes' => $this->getLogSizes(),
        ];
    }
    
    /**
     * Get active alerts
     */
    protected function getActiveAlerts(): array
    {
        $alerts = [];
        
        // Check for recent critical errors
        $recentErrors = Cache::get('import_monitoring:alerts', []);
        foreach ($recentErrors as $alert) {
            if (isset($alert['severity']) && $alert['severity'] === 'critical') {
                $alerts[] = $alert;
            }
        }
        
        // Check system thresholds
        $memoryStatus = $this->getMemoryStatus();
        if ($memoryStatus['percentage'] > 80) {
            $alerts[] = [
                'type' => 'high_memory_usage',
                'severity' => 'warning',
                'message' => 'Memory usage is above 80%',
                'data' => $memoryStatus,
                'timestamp' => now()->toISOString(),
            ];
        }
        
        $diskUsage = $this->getDiskUsage();
        if ($diskUsage['percentage'] > 85) {
            $alerts[] = [
                'type' => 'high_disk_usage',
                'severity' => 'warning',
                'message' => 'Disk usage is above 85%',
                'data' => $diskUsage,
                'timestamp' => now()->toISOString(),
            ];
        }
        
        return $alerts;
    }
    
    /**
     * Get user activity metrics
     */
    protected function getUserActivityMetrics(Carbon $startTime): array
    {
        $uploads = QuestionUpload::with('uploadedBy')
            ->where('created_at', '>=', $startTime)
            ->get();
        
        $userActivity = [];
        foreach ($uploads as $upload) {
            $userId = $upload->uploaded_by_id;
            $userName = $upload->uploadedBy?->name ?? 'Unknown';
            
            if (!isset($userActivity[$userId])) {
                $userActivity[$userId] = [
                    'user_id' => $userId,
                    'user_name' => $userName,
                    'total_imports' => 0,
                    'successful_imports' => 0,
                    'failed_imports' => 0,
                    'total_rows' => 0,
                ];
            }
            
            $userActivity[$userId]['total_imports']++;
            if ($upload->status === QuestionUpload::STATUS_UPLOADED) {
                $userActivity[$userId]['successful_imports']++;
            } elseif ($upload->status === QuestionUpload::STATUS_FAILED) {
                $userActivity[$userId]['failed_imports']++;
            }
            $userActivity[$userId]['total_rows'] += $upload->statistics['processed_rows'] ?? 0;
        }
        
        return array_values($userActivity);
    }
    
    /**
     * Get chart data for visualization
     */
    protected function getChartData(Carbon $startTime): array
    {
        $uploads = QuestionUpload::where('created_at', '>=', $startTime)
            ->orderBy('created_at')
            ->get();
        
        // Imports over time
        $importTimeline = [];
        $errorTimeline = [];
        $performanceTimeline = [];
        
        foreach ($uploads as $upload) {
            $hour = $upload->created_at->format('Y-m-d H:00');
            
            if (!isset($importTimeline[$hour])) {
                $importTimeline[$hour] = 0;
                $errorTimeline[$hour] = 0;
                $performanceTimeline[$hour] = [];
            }
            
            $importTimeline[$hour]++;
            $errorTimeline[$hour] += $upload->statistics['total_errors'] ?? 0;
            
            if (isset($upload->statistics['monitoring_report']['summary']['processing_rate'])) {
                $performanceTimeline[$hour][] = $upload->statistics['monitoring_report']['summary']['processing_rate'];
            }
        }
        
        // Calculate average performance per hour
        foreach ($performanceTimeline as $hour => $rates) {
            if (!empty($rates)) {
                $performanceTimeline[$hour] = round(array_sum($rates) / count($rates), 2);
            } else {
                $performanceTimeline[$hour] = 0;
            }
        }
        
        return [
            'imports_timeline' => $this->formatTimelineData($importTimeline),
            'errors_timeline' => $this->formatTimelineData($errorTimeline),
            'performance_timeline' => $this->formatTimelineData($performanceTimeline),
            'question_types_distribution' => $this->getQuestionTypesDistribution($uploads),
            'subjects_distribution' => $this->getSubjectsDistribution($uploads),
        ];
    }
    
    /**
     * Helper methods
     */
    
    protected function getStartTime(string $range): Carbon
    {
        return match($range) {
            '1h' => now()->subHour(),
            '6h' => now()->subHours(6),
            '24h' => now()->subDay(),
            '7d' => now()->subWeek(),
            '30d' => now()->subMonth(),
            default => now()->subDay(),
        };
    }
    
    protected function calculateAverageProcessingTime($uploads): string
    {
        if ($uploads->isEmpty()) {
            return '0s';
        }
        
        $totalTime = 0;
        $count = 0;
        
        foreach ($uploads as $upload) {
            if ($upload->started_at && $upload->completed_at) {
                $totalTime += $upload->started_at->diffInSeconds($upload->completed_at);
                $count++;
            }
        }
        
        if ($count === 0) {
            return '0s';
        }
        
        $average = $totalTime / $count;
        
        if ($average < 60) {
            return round($average) . 's';
        } elseif ($average < 3600) {
            return round($average / 60) . 'm';
        } else {
            return round($average / 3600, 1) . 'h';
        }
    }
    
    protected function getDiskUsage(): array
    {
        $total = disk_total_space(storage_path());
        $free = disk_free_space(storage_path());
        $used = $total - $free;
        
        return [
            'total' => $this->formatBytes($total),
            'used' => $this->formatBytes($used),
            'free' => $this->formatBytes($free),
            'percentage' => round(($used / $total) * 100, 2),
        ];
    }
    
    protected function getMemoryStatus(): array
    {
        $memoryLimit = $this->getMemoryLimit();
        $memoryUsage = memory_get_usage(true);
        $memoryPeak = memory_get_peak_usage(true);
        
        return [
            'limit' => $this->formatBytes($memoryLimit),
            'current' => $this->formatBytes($memoryUsage),
            'peak' => $this->formatBytes($memoryPeak),
            'percentage' => $memoryLimit > 0 ? round(($memoryUsage / $memoryLimit) * 100, 2) : 0,
        ];
    }
    
    protected function getDatabaseStatus(): array
    {
        try {
            $pdo = DB::connection()->getPdo();
            $status = $pdo->getAttribute(\PDO::ATTR_CONNECTION_STATUS);
            
            return [
                'connected' => true,
                'status' => $status,
                'pending_queries' => DB::connection()->getPendingQueryCount ?? 0,
            ];
        } catch (\Exception $e) {
            return [
                'connected' => false,
                'error' => $e->getMessage(),
            ];
        }
    }
    
    protected function getQueueStatus(): array
    {
        // This would connect to your queue system (Redis, etc.)
        return [
            'pending_jobs' => 0, // Implement based on your queue driver
            'failed_jobs' => DB::table('failed_jobs')->count(),
            'processed_today' => 0, // Implement based on your tracking
        ];
    }
    
    protected function getLogSizes(): array
    {
        $logPath = storage_path('logs');
        $sizes = [];
        
        $directories = ['csv_import', 'performance', 'errors', 'activity', 'alerts'];
        
        foreach ($directories as $dir) {
            $path = $logPath . '/' . $dir;
            if (File::exists($path)) {
                $size = 0;
                foreach (File::allFiles($path) as $file) {
                    $size += $file->getSize();
                }
                $sizes[$dir] = $this->formatBytes($size);
            }
        }
        
        return $sizes;
    }
    
    protected function getActiveImports(): array
    {
        return QuestionUpload::where('status', QuestionUpload::STATUS_UPLOADING)
            ->with('uploadedBy')
            ->get()
            ->map(function ($upload) {
                $progress = Cache::get("import_progress:{$upload->uuid}");
                return [
                    'id' => $upload->uuid,
                    'name' => $upload->name,
                    'user' => $upload->uploadedBy?->name,
                    'progress' => $progress['progress'] ?? 0,
                    'processed' => $progress['processed_rows'] ?? 0,
                    'total' => $progress['total_rows'] ?? 0,
                ];
            })
            ->toArray();
    }
    
    protected function getSystemMetrics(): array
    {
        return [
            'cpu_usage' => sys_getloadavg()[0] ?? 0,
            'memory_usage' => memory_get_usage(true),
            'memory_peak' => memory_get_peak_usage(true),
            'disk_free' => disk_free_space(storage_path()),
        ];
    }
    
    protected function getRecentErrors(int $limit): array
    {
        // This would fetch from your error log
        return [];
    }
    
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
    
    protected function parseMemoryString(string $memory): int
    {
        preg_match('/^([\d.]+)\s*([KMGT]?B)?$/i', trim($memory), $matches);
        
        if (empty($matches)) {
            return 0;
        }
        
        $value = (float) $matches[1];
        $unit = strtoupper($matches[2] ?? 'B');
        
        $multipliers = [
            'B' => 1,
            'KB' => 1024,
            'MB' => 1024 * 1024,
            'GB' => 1024 * 1024 * 1024,
            'TB' => 1024 * 1024 * 1024 * 1024,
        ];
        
        return (int) ($value * ($multipliers[$unit] ?? 1));
    }
    
    protected function getMemoryLimit(): int
    {
        $limit = ini_get('memory_limit');
        if ($limit === '-1') {
            return PHP_INT_MAX;
        }
        
        return $this->parseMemoryString($limit);
    }
    
    protected function formatTimelineData(array $data): array
    {
        $formatted = [];
        foreach ($data as $time => $value) {
            $formatted[] = [
                'time' => $time,
                'value' => $value,
            ];
        }
        return $formatted;
    }
    
    protected function getQuestionTypesDistribution($uploads): array
    {
        $distribution = [];
        
        foreach ($uploads as $upload) {
            if (isset($upload->statistics['question_types'])) {
                foreach ($upload->statistics['question_types'] as $type => $count) {
                    if (!isset($distribution[$type])) {
                        $distribution[$type] = 0;
                    }
                    $distribution[$type] += $count;
                }
            }
        }
        
        return $distribution;
    }
    
    protected function getSubjectsDistribution($uploads): array
    {
        $distribution = [];
        
        foreach ($uploads as $upload) {
            if (isset($upload->statistics['subjects_breakdown'])) {
                foreach ($upload->statistics['subjects_breakdown'] as $subject => $data) {
                    if (!isset($distribution[$subject])) {
                        $distribution[$subject] = 0;
                    }
                    $distribution[$subject] += $data['total'] ?? 0;
                }
            }
        }
        
        return $distribution;
    }
    
    protected function getImportTimeline(string $uploadId): array
    {
        // This would fetch checkpoint data from logs
        return [];
    }
    
    protected function getImportErrorAnalysis(string $uploadId): array
    {
        $detector = new ErrorPatternDetector($uploadId);
        return $detector->getPatternStatistics();
    }
    
    protected function getPerformanceBreakdown($metrics): array
    {
        if (!$metrics || !isset($metrics['performance'])) {
            return [];
        }
        
        return [
            'memory_usage' => $metrics['performance']['memory_usage'] ?? [],
            'processing_rate' => $metrics['performance']['processing_rate'] ?? [],
            'db_queries' => $metrics['performance']['db_queries'] ?? [],
        ];
    }
}