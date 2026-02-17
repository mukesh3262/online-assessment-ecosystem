<?php

declare(strict_types=1);

namespace App\Services\Import;

use App\Models\QuestionUpload;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

/**
 * Import Audit Service
 * 
 * Provides comprehensive audit trail for import operations:
 * - Tracks all import activities
 * - Records user actions
 * - Maintains change history
 * - Generates audit reports
 */
class ImportAuditService
{
    private array $auditLog = [];
    private ?int $uploadId = null;
    private ?int $userId = null;
    private string $sessionId;
    private array $metrics = [];

    public function __construct()
    {
        $this->sessionId = uniqid('import_', true);
        $this->userId = Auth::id();
    }

    /**
     * Start audit trail for an import
     *
     * @param QuestionUpload $upload
     * @param array $metadata
     * @return void
     */
    public function startAudit(QuestionUpload $upload, array $metadata = []): void
    {
        $this->uploadId = $upload->id;
        
        $auditEntry = [
            'event' => 'import_started',
            'upload_id' => $upload->id,
            'user_id' => $this->userId,
            'session_id' => $this->sessionId,
            'timestamp' => now()->toISOString(),
            'metadata' => array_merge($metadata, [
                'file_name' => $upload->file,
                'file_size' => $upload->file_size ?? null,
                'ip_address' => request()->ip(),
                'user_agent' => request()->userAgent(),
            ])
        ];

        $this->addAuditEntry($auditEntry);
        $this->persistAuditEntry($auditEntry);

        Log::info('Import audit trail started', [
            'upload_id' => $upload->id,
            'session_id' => $this->sessionId
        ]);
    }

    /**
     * Record a row processing event
     *
     * @param int $rowNumber
     * @param string $status
     * @param array $data
     * @return void
     */
    public function recordRowProcessing(int $rowNumber, string $status, array $data = []): void
    {
        $auditEntry = [
            'event' => 'row_processed',
            'upload_id' => $this->uploadId,
            'session_id' => $this->sessionId,
            'timestamp' => now()->toISOString(),
            'row_number' => $rowNumber,
            'status' => $status,
            'data' => $this->sanitizeData($data)
        ];

        $this->addAuditEntry($auditEntry);

        // Update metrics
        $this->updateMetrics($status);

        // Persist periodically to avoid memory issues
        if (count($this->auditLog) >= 100) {
            $this->flushAuditLog();
        }
    }

    /**
     * Record validation event
     *
     * @param string $type
     * @param array $results
     * @return void
     */
    public function recordValidation(string $type, array $results): void
    {
        $auditEntry = [
            'event' => 'validation_performed',
            'upload_id' => $this->uploadId,
            'session_id' => $this->sessionId,
            'timestamp' => now()->toISOString(),
            'validation_type' => $type,
            'results' => [
                'errors_count' => $results['errors_count'] ?? 0,
                'warnings_count' => $results['warnings_count'] ?? 0,
                'passed' => $results['passed'] ?? false
            ]
        ];

        $this->addAuditEntry($auditEntry);
        $this->persistAuditEntry($auditEntry);
    }

    /**
     * Record transaction event
     *
     * @param string $action
     * @param array $details
     * @return void
     */
    public function recordTransaction(string $action, array $details = []): void
    {
        $auditEntry = [
            'event' => 'transaction_event',
            'upload_id' => $this->uploadId,
            'session_id' => $this->sessionId,
            'timestamp' => now()->toISOString(),
            'action' => $action,
            'details' => $details
        ];

        $this->addAuditEntry($auditEntry);

        // Important transaction events should be persisted immediately
        if (in_array($action, ['commit', 'rollback', 'savepoint_created', 'savepoint_released'])) {
            $this->persistAuditEntry($auditEntry);
        }
    }

    /**
     * Record an error event
     *
     * @param string $errorType
     * @param string $message
     * @param array $context
     * @return void
     */
    public function recordError(string $errorType, string $message, array $context = []): void
    {
        $auditEntry = [
            'event' => 'error_occurred',
            'upload_id' => $this->uploadId,
            'session_id' => $this->sessionId,
            'timestamp' => now()->toISOString(),
            'error_type' => $errorType,
            'message' => $message,
            'context' => $this->sanitizeData($context)
        ];

        $this->addAuditEntry($auditEntry);
        $this->persistAuditEntry($auditEntry);

        // Also log to application logs
        Log::error("Import error: {$errorType}", array_merge([
            'upload_id' => $this->uploadId,
            'message' => $message
        ], $context));
    }

    /**
     * Complete the audit trail
     *
     * @param string $status
     * @param array $summary
     * @return void
     */
    public function completeAudit(string $status, array $summary = []): void
    {
        // Flush any remaining audit entries
        $this->flushAuditLog();

        $auditEntry = [
            'event' => 'import_completed',
            'upload_id' => $this->uploadId,
            'user_id' => $this->userId,
            'session_id' => $this->sessionId,
            'timestamp' => now()->toISOString(),
            'status' => $status,
            'summary' => array_merge($summary, [
                'metrics' => $this->metrics,
                'total_audit_entries' => count($this->auditLog)
            ])
        ];

        $this->persistAuditEntry($auditEntry);

        // Generate and save audit report
        $this->generateAuditReport($status, $summary);

        Log::info('Import audit trail completed', [
            'upload_id' => $this->uploadId,
            'session_id' => $this->sessionId,
            'status' => $status
        ]);
    }

    /**
     * Generate audit report
     *
     * @param string $status
     * @param array $summary
     * @return string Report file path
     */
    private function generateAuditReport(string $status, array $summary): string
    {
        $report = [
            'audit_report' => [
                'generated_at' => now()->toISOString(),
                'upload_id' => $this->uploadId,
                'session_id' => $this->sessionId,
                'user_id' => $this->userId,
                'status' => $status,
                'summary' => $summary,
                'metrics' => $this->metrics,
                'timeline' => $this->generateTimeline(),
                'statistics' => $this->generateStatistics()
            ]
        ];

        $reportJson = json_encode($report, JSON_PRETTY_PRINT);
        $fileName = "audit_reports/import_{$this->uploadId}_{$this->sessionId}.json";
        
        Storage::put($fileName, $reportJson);

        // Store report reference in database
        DB::table('import_audit_reports')->insert([
            'upload_id' => $this->uploadId,
            'session_id' => $this->sessionId,
            'user_id' => $this->userId,
            'status' => $status,
            'report_path' => $fileName,
            'created_at' => now(),
            'updated_at' => now()
        ]);

        return $fileName;
    }

    /**
     * Generate timeline of events
     *
     * @return array
     */
    private function generateTimeline(): array
    {
        $timeline = [];
        $events = DB::table('import_audit_logs')
            ->where('session_id', $this->sessionId)
            ->orderBy('created_at')
            ->get();

        foreach ($events as $event) {
            $eventData = json_decode($event->data, true);
            $timeline[] = [
                'timestamp' => $event->created_at,
                'event' => $eventData['event'] ?? 'unknown',
                'details' => $eventData['details'] ?? null
            ];
        }

        return $timeline;
    }

    /**
     * Generate statistics from audit data
     *
     * @return array
     */
    private function generateStatistics(): array
    {
        $stats = [
            'total_rows_processed' => $this->metrics['total_processed'] ?? 0,
            'successful_imports' => $this->metrics['success'] ?? 0,
            'failed_imports' => $this->metrics['failed'] ?? 0,
            'warnings' => $this->metrics['warnings'] ?? 0,
            'validations_performed' => $this->metrics['validations'] ?? 0,
            'transactions' => $this->metrics['transactions'] ?? 0,
            'errors_by_type' => $this->getErrorsByType(),
            'processing_time' => $this->calculateProcessingTime()
        ];

        return $stats;
    }

    /**
     * Get errors grouped by type
     *
     * @return array
     */
    private function getErrorsByType(): array
    {
        return DB::table('import_audit_logs')
            ->where('session_id', $this->sessionId)
            ->where('event', 'error_occurred')
            ->selectRaw("JSON_EXTRACT(data, '$.error_type') as error_type, COUNT(*) as count")
            ->groupBy('error_type')
            ->pluck('count', 'error_type')
            ->toArray();
    }

    /**
     * Calculate total processing time
     *
     * @return array
     */
    private function calculateProcessingTime(): array
    {
        $firstEntry = DB::table('import_audit_logs')
            ->where('session_id', $this->sessionId)
            ->orderBy('created_at')
            ->first();

        $lastEntry = DB::table('import_audit_logs')
            ->where('session_id', $this->sessionId)
            ->orderBy('created_at', 'desc')
            ->first();

        if ($firstEntry && $lastEntry) {
            $start = \Carbon\Carbon::parse($firstEntry->created_at);
            $end = \Carbon\Carbon::parse($lastEntry->created_at);
            
            return [
                'start_time' => $start->toISOString(),
                'end_time' => $end->toISOString(),
                'duration_seconds' => $end->diffInSeconds($start),
                'duration_human' => $end->diffForHumans($start, true)
            ];
        }

        return [];
    }

    /**
     * Add audit entry to log
     *
     * @param array $entry
     * @return void
     */
    private function addAuditEntry(array $entry): void
    {
        $this->auditLog[] = $entry;
    }

    /**
     * Persist audit entry to database
     *
     * @param array $entry
     * @return void
     */
    private function persistAuditEntry(array $entry): void
    {
        try {
            DB::table('import_audit_logs')->insert([
                'upload_id' => $entry['upload_id'] ?? $this->uploadId,
                'session_id' => $entry['session_id'] ?? $this->sessionId,
                'user_id' => $entry['user_id'] ?? $this->userId,
                'event' => $entry['event'],
                'data' => json_encode($entry),
                'created_at' => now(),
                'updated_at' => now()
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to persist audit entry', [
                'error' => $e->getMessage(),
                'entry' => $entry
            ]);
        }
    }

    /**
     * Flush audit log to database
     *
     * @return void
     */
    private function flushAuditLog(): void
    {
        if (empty($this->auditLog)) {
            return;
        }

        $entries = [];
        foreach ($this->auditLog as $entry) {
            $entries[] = [
                'upload_id' => $entry['upload_id'] ?? $this->uploadId,
                'session_id' => $entry['session_id'] ?? $this->sessionId,
                'user_id' => $entry['user_id'] ?? $this->userId,
                'event' => $entry['event'],
                'data' => json_encode($entry),
                'created_at' => now(),
                'updated_at' => now()
            ];
        }

        try {
            DB::table('import_audit_logs')->insert($entries);
            $this->auditLog = []; // Clear after successful flush
        } catch (\Exception $e) {
            Log::error('Failed to flush audit log', [
                'error' => $e->getMessage(),
                'entries_count' => count($entries)
            ]);
        }
    }

    /**
     * Update metrics
     *
     * @param string $status
     * @return void
     */
    private function updateMetrics(string $status): void
    {
        if (!isset($this->metrics['total_processed'])) {
            $this->metrics['total_processed'] = 0;
        }
        $this->metrics['total_processed']++;

        if (!isset($this->metrics[$status])) {
            $this->metrics[$status] = 0;
        }
        $this->metrics[$status]++;
    }

    /**
     * Sanitize sensitive data
     *
     * @param array $data
     * @return array
     */
    private function sanitizeData(array $data): array
    {
        $sensitiveKeys = ['password', 'token', 'secret', 'key', 'credential'];
        
        array_walk_recursive($data, function (&$value, $key) use ($sensitiveKeys) {
            foreach ($sensitiveKeys as $sensitive) {
                if (stripos($key, $sensitive) !== false) {
                    $value = '***REDACTED***';
                    break;
                }
            }
        });

        return $data;
    }

    /**
     * Get audit trail for an upload
     *
     * @param int $uploadId
     * @return array
     */
    public static function getAuditTrail(int $uploadId): array
    {
        $logs = DB::table('import_audit_logs')
            ->where('upload_id', $uploadId)
            ->orderBy('created_at')
            ->get();

        $trail = [];
        foreach ($logs as $log) {
            $trail[] = json_decode($log->data, true);
        }

        return $trail;
    }

    /**
     * Get audit report for an upload
     *
     * @param int $uploadId
     * @return array|null
     */
    public static function getAuditReport(int $uploadId): ?array
    {
        $report = DB::table('import_audit_reports')
            ->where('upload_id', $uploadId)
            ->orderBy('created_at', 'desc')
            ->first();

        if (!$report) {
            return null;
        }

        $reportContent = Storage::get($report->report_path);
        return json_decode($reportContent, true);
    }
}