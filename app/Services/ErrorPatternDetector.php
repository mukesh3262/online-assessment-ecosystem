<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use App\Mail\ImportAlertMail;

class ErrorPatternDetector
{
    private const CACHE_PREFIX = 'error_patterns:';
    private const PATTERN_TTL = 86400; // 24 hours
    private const ALERT_THRESHOLD = 5; // Alert after 5 similar errors
    private const TIME_WINDOW = 3600; // 1 hour window for pattern detection

    protected array $patterns = [];
    protected array $alerts = [];
    protected ?string $context = null;

    public function __construct(?string $context = null)
    {
        $this->context = $context;
        $this->loadPatterns();
    }

    /**
     * Analyze error and detect patterns
     */
    public function analyzeError(string $errorMessage, array $metadata = []): array
    {
        $pattern = $this->extractPattern($errorMessage);
        $signature = $this->generateSignature($pattern, $metadata);
        
        // Track pattern occurrence
        $this->trackPattern($signature, $errorMessage, $metadata);
        
        // Check if pattern threshold exceeded
        $analysis = $this->checkPatternThreshold($signature);
        
        // Detect known issues
        $knownIssue = $this->detectKnownIssue($errorMessage, $metadata);
        
        // Generate recommendations
        $recommendations = $this->generateRecommendations($pattern, $metadata);
        
        // Log pattern analysis
        Log::channel('error_patterns')->info('Error pattern analyzed', [
            'pattern' => $pattern,
            'signature' => $signature,
            'occurrences' => $analysis['count'],
            'known_issue' => $knownIssue,
            'recommendations' => $recommendations,
            'context' => $this->context,
        ]);
        
        return [
            'pattern' => $pattern,
            'signature' => $signature,
            'analysis' => $analysis,
            'known_issue' => $knownIssue,
            'recommendations' => $recommendations,
            'should_alert' => $analysis['should_alert'],
        ];
    }

    /**
     * Extract pattern from error message
     */
    protected function extractPattern(string $message): string
    {
        // Remove specific values to identify patterns
        $pattern = $message;
        
        // Remove numbers
        $pattern = preg_replace('/\d+/', '{NUM}', $pattern);
        
        // Remove quoted strings
        $pattern = preg_replace('/["\']([^"\']*)["\']/', '"{STR}"', $pattern);
        
        // Remove file paths
        $pattern = preg_replace('/[\/\\\\][\w\/\\\\.-]+/', '{PATH}', $pattern);
        
        // Remove IDs and UUIDs
        $pattern = preg_replace('/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i', '{UUID}', $pattern);
        $pattern = preg_replace('/\b[a-f0-9]{24}\b/i', '{ID}', $pattern);
        
        // Remove email addresses
        $pattern = preg_replace('/[\w\.-]+@[\w\.-]+\.\w+/', '{EMAIL}', $pattern);
        
        // Remove URLs
        $pattern = preg_replace('/https?:\/\/[^\s]+/', '{URL}', $pattern);
        
        return trim($pattern);
    }

    /**
     * Generate unique signature for pattern
     */
    protected function generateSignature(string $pattern, array $metadata): string
    {
        $components = [
            $pattern,
            $metadata['error_type'] ?? 'unknown',
            $metadata['context'] ?? 'general',
        ];
        
        return md5(implode('|', $components));
    }

    /**
     * Track pattern occurrence
     */
    protected function trackPattern(string $signature, string $originalMessage, array $metadata): void
    {
        $cacheKey = self::CACHE_PREFIX . $signature;
        $data = Cache::get($cacheKey, [
            'first_seen' => now()->timestamp,
            'last_seen' => now()->timestamp,
            'count' => 0,
            'examples' => [],
            'metadata' => [],
        ]);
        
        $data['last_seen'] = now()->timestamp;
        $data['count']++;
        
        // Keep up to 5 examples
        if (count($data['examples']) < 5) {
            $data['examples'][] = [
                'message' => substr($originalMessage, 0, 500),
                'timestamp' => now()->toISOString(),
                'metadata' => array_slice($metadata, 0, 10),
            ];
        }
        
        // Merge metadata
        foreach ($metadata as $key => $value) {
            if (!isset($data['metadata'][$key])) {
                $data['metadata'][$key] = [];
            }
            if (!in_array($value, $data['metadata'][$key])) {
                $data['metadata'][$key][] = $value;
            }
        }
        
        Cache::put($cacheKey, $data, self::PATTERN_TTL);
        
        // Update patterns array
        $this->patterns[$signature] = $data;
    }

    /**
     * Check if pattern threshold exceeded
     */
    protected function checkPatternThreshold(string $signature): array
    {
        $data = $this->patterns[$signature] ?? [];
        
        if (empty($data)) {
            return ['count' => 0, 'should_alert' => false];
        }
        
        $count = $data['count'];
        $timeWindow = now()->timestamp - self::TIME_WINDOW;
        $recentCount = 0;
        
        // Count recent occurrences
        foreach ($data['examples'] as $example) {
            $exampleTime = strtotime($example['timestamp']);
            if ($exampleTime >= $timeWindow) {
                $recentCount++;
            }
        }
        
        $shouldAlert = $count >= self::ALERT_THRESHOLD && $recentCount >= 3;
        
        if ($shouldAlert && !$this->hasRecentAlert($signature)) {
            $this->raiseAlert($signature, $data);
        }
        
        return [
            'count' => $count,
            'recent_count' => $recentCount,
            'should_alert' => $shouldAlert,
            'threshold' => self::ALERT_THRESHOLD,
        ];
    }

    /**
     * Detect known issues based on patterns
     */
    protected function detectKnownIssue(string $message, array $metadata): ?array
    {
        $knownIssues = [
            [
                'pattern' => '/memory.*exhausted/i',
                'issue' => 'Memory Limit Exceeded',
                'severity' => 'critical',
                'solution' => 'Increase PHP memory limit or reduce chunk size',
                'documentation' => 'https://docs.example.com/memory-issues',
            ],
            [
                'pattern' => '/duplicate.*entry.*questions\.code/i',
                'issue' => 'Duplicate Question Code',
                'severity' => 'warning',
                'solution' => 'Remove duplicate codes from CSV or leave code column empty for auto-generation',
                'documentation' => 'https://docs.example.com/duplicate-codes',
            ],
            [
                'pattern' => '/subject.*not found/i',
                'issue' => 'Invalid Subject',
                'severity' => 'error',
                'solution' => 'Ensure all subjects in CSV exist in the database',
                'documentation' => 'https://docs.example.com/subjects',
            ],
            [
                'pattern' => '/option.*required/i',
                'issue' => 'Missing MCQ Options',
                'severity' => 'error',
                'solution' => 'MCQ questions require at least 4 options',
                'documentation' => 'https://docs.example.com/mcq-format',
            ],
            [
                'pattern' => '/connection.*refused/i',
                'issue' => 'Database Connection Failed',
                'severity' => 'critical',
                'solution' => 'Check database server status and connection settings',
                'documentation' => 'https://docs.example.com/database-connection',
            ],
            [
                'pattern' => '/timeout/i',
                'issue' => 'Processing Timeout',
                'severity' => 'warning',
                'solution' => 'Increase max_execution_time or process smaller batches',
                'documentation' => 'https://docs.example.com/timeouts',
            ],
            [
                'pattern' => '/invalid.*base64/i',
                'issue' => 'Invalid Image Data',
                'severity' => 'warning',
                'solution' => 'Check image encoding in CSV file',
                'documentation' => 'https://docs.example.com/image-formats',
            ],
        ];
        
        foreach ($knownIssues as $knownIssue) {
            if (preg_match($knownIssue['pattern'], $message)) {
                return $knownIssue;
            }
        }
        
        return null;
    }

    /**
     * Generate recommendations based on error patterns
     */
    protected function generateRecommendations(string $pattern, array $metadata): array
    {
        $recommendations = [];
        
        // Memory-related recommendations
        if (str_contains($pattern, 'memory')) {
            $recommendations[] = [
                'type' => 'configuration',
                'action' => 'Increase memory_limit in php.ini',
                'priority' => 'high',
            ];
            $recommendations[] = [
                'type' => 'optimization',
                'action' => 'Reduce chunk size for processing',
                'priority' => 'medium',
            ];
        }
        
        // Database-related recommendations
        if (str_contains($pattern, 'database') || str_contains($pattern, 'SQL')) {
            $recommendations[] = [
                'type' => 'database',
                'action' => 'Check database connection and server status',
                'priority' => 'high',
            ];
            $recommendations[] = [
                'type' => 'optimization',
                'action' => 'Consider adding database indexes',
                'priority' => 'low',
            ];
        }
        
        // Validation-related recommendations
        if (str_contains($pattern, 'validation') || str_contains($pattern, 'required')) {
            $recommendations[] = [
                'type' => 'data_quality',
                'action' => 'Review CSV file format and required fields',
                'priority' => 'high',
            ];
            $recommendations[] = [
                'type' => 'documentation',
                'action' => 'Provide CSV template to users',
                'priority' => 'medium',
            ];
        }
        
        // Duplicate-related recommendations
        if (str_contains($pattern, 'duplicate') || str_contains($pattern, 'unique')) {
            $recommendations[] = [
                'type' => 'data_quality',
                'action' => 'Remove duplicate entries from CSV',
                'priority' => 'high',
            ];
            $recommendations[] = [
                'type' => 'feature',
                'action' => 'Consider implementing duplicate handling strategy',
                'priority' => 'low',
            ];
        }
        
        // Performance-related recommendations
        if (str_contains($pattern, 'timeout') || str_contains($pattern, 'slow')) {
            $recommendations[] = [
                'type' => 'configuration',
                'action' => 'Increase max_execution_time',
                'priority' => 'medium',
            ];
            $recommendations[] = [
                'type' => 'optimization',
                'action' => 'Process imports in background job',
                'priority' => 'high',
            ];
        }
        
        return $recommendations;
    }

    /**
     * Check if alert was recently sent
     */
    protected function hasRecentAlert(string $signature): bool
    {
        $alertKey = self::CACHE_PREFIX . 'alert:' . $signature;
        return Cache::has($alertKey);
    }

    /**
     * Raise alert for pattern
     */
    protected function raiseAlert(string $signature, array $data): void
    {
        $alert = [
            'signature' => $signature,
            'count' => $data['count'],
            'first_seen' => date('Y-m-d H:i:s', $data['first_seen']),
            'last_seen' => date('Y-m-d H:i:s', $data['last_seen']),
            'examples' => $data['examples'],
            'metadata' => $data['metadata'],
            'context' => $this->context,
            'timestamp' => now()->toISOString(),
        ];
        
        $this->alerts[] = $alert;
        
        // Log alert
        Log::channel('alerts')->critical('Error pattern threshold exceeded', $alert);
        
        // Send notification (implement based on your notification preferences)
        $this->sendAlertNotification($alert);
        
        // Mark alert as sent (prevent spam)
        $alertKey = self::CACHE_PREFIX . 'alert:' . $signature;
        Cache::put($alertKey, true, 3600); // Don't alert again for 1 hour
    }

    /**
     * Send alert notification
     */
    protected function sendAlertNotification(array $alert): void
    {
        try {
            // Send to configured alert recipients
            $recipients = config('monitoring.alert_recipients', []);
            
            if (!empty($recipients)) {
                // Mail::to($recipients)->send(new ImportAlertMail($alert));
                
                // For now, just log it
                Log::channel('alerts')->info('Alert notification would be sent', [
                    'recipients' => $recipients,
                    'alert_signature' => $alert['signature'],
                ]);
            }
            
            // You could also send to Slack, Discord, etc.
            // $this->sendToSlack($alert);
            
        } catch (\Exception $e) {
            Log::error('Failed to send alert notification', [
                'error' => $e->getMessage(),
                'alert' => $alert['signature'],
            ]);
        }
    }

    /**
     * Load existing patterns from cache
     */
    protected function loadPatterns(): void
    {
        // This would load patterns from cache if needed
        // For now, patterns are loaded on-demand
        $this->patterns = [];
    }

    /**
     * Get pattern statistics
     */
    public function getPatternStatistics(): array
    {
        $stats = [
            'total_patterns' => count($this->patterns),
            'critical_patterns' => 0,
            'warning_patterns' => 0,
            'recent_patterns' => 0,
            'top_patterns' => [],
        ];
        
        $timeWindow = now()->timestamp - self::TIME_WINDOW;
        
        foreach ($this->patterns as $signature => $data) {
            if ($data['count'] >= self::ALERT_THRESHOLD) {
                $stats['critical_patterns']++;
            } elseif ($data['count'] >= 3) {
                $stats['warning_patterns']++;
            }
            
            if ($data['last_seen'] >= $timeWindow) {
                $stats['recent_patterns']++;
            }
            
            $stats['top_patterns'][] = [
                'signature' => $signature,
                'count' => $data['count'],
                'last_seen' => date('Y-m-d H:i:s', $data['last_seen']),
            ];
        }
        
        // Sort top patterns by count
        usort($stats['top_patterns'], function($a, $b) {
            return $b['count'] - $a['count'];
        });
        
        // Keep only top 10
        $stats['top_patterns'] = array_slice($stats['top_patterns'], 0, 10);
        
        return $stats;
    }

    /**
     * Clear pattern cache
     */
    public function clearPatterns(): void
    {
        // Clear all pattern cache entries
        Cache::forget(self::CACHE_PREFIX . '*');
        $this->patterns = [];
        $this->alerts = [];
    }
}