<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class ProgressTracking extends Model
{
    const STATUS_PENDING = 'pending';
    const STATUS_STARTING = 'starting';
    const STATUS_PROCESSING = 'processing';
    const STATUS_COMPLETED = 'completed';
    const STATUS_FAILED = 'failed';
    const STATUS_CANCELLED = 'cancelled';
    const STATUS_PAUSED = 'paused';

    protected $fillable = [
        'trackable_type',
        'trackable_id',
        'session_id',
        'status',
        'phase',
        'current_step',
        'total_steps',
        'processed_items',
        'total_items',
        'percentage',
        'message',
        'metadata',
        'started_at',
        'completed_at',
        'last_activity_at',
        'estimated_seconds_remaining',
        'is_cancellable',
        'is_pausable',
    ];

    protected $casts = [
        'metadata' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'last_activity_at' => 'datetime',
        'is_cancellable' => 'boolean',
        'is_pausable' => 'boolean',
        'percentage' => 'float',
    ];

    /**
     * Get the owning trackable model.
     */
    public function trackable(): MorphTo
    {
        return $this->morphTo();
    }

    /**
     * Create a new progress tracking record
     */
    public static function startTracking($trackable, string $sessionId = null): self
    {
        return self::create([
            'trackable_type' => get_class($trackable),
            'trackable_id' => $trackable->id,
            'session_id' => $sessionId ?? uniqid('progress_'),
            'status' => self::STATUS_PENDING,
            'percentage' => 0,
            'message' => 'Initializing...',
            'started_at' => now(),
            'last_activity_at' => now(),
        ]);
    }

    /**
     * Update progress with detailed information
     */
    public function updateProgress(array $data): self
    {
        try {
            // Calculate percentage if items are provided
            if (isset($data['processed_items']) && isset($data['total_items']) && $data['total_items'] > 0) {
                $data['percentage'] = round(($data['processed_items'] / $data['total_items']) * 100, 2);
            }

            // Calculate ETA if we have processing data
            if (isset($data['processed_items']) && $data['processed_items'] > 0) {
                $data['estimated_seconds_remaining'] = $this->calculateETA($data['processed_items'], $data['total_items'] ?? $this->total_items);
            }

            // Update last activity timestamp
            $data['last_activity_at'] = now();

            // Update the model
            $this->update($data);

            // Broadcast SSE update
            $this->broadcastUpdate();

            return $this;
        } catch (\Exception $e) {
            Log::error('Failed to update progress tracking', [
                'progress_id' => $this->id,
                'error' => $e->getMessage(),
                'data' => $data,
            ]);
            throw $e;
        }
    }

    /**
     * Calculate estimated time remaining
     */
    protected function calculateETA(int $processed, int $total): ?int
    {
        if (!$this->started_at || $processed <= 0 || $total <= 0) {
            return null;
        }

        $elapsed = $this->started_at->diffInSeconds(now());
        if ($elapsed <= 0) {
            return null;
        }

        $rate = $processed / $elapsed; // items per second
        if ($rate <= 0) {
            return null;
        }

        $remaining = $total - $processed;
        return (int) ceil($remaining / $rate);
    }

    /**
     * Broadcast update via SSE
     */
    protected function broadcastUpdate(): void
    {
        // Store in cache for SSE endpoint to pick up
        $cacheKey = "sse_progress_{$this->session_id}";
        cache()->put($cacheKey, $this->toArray(), now()->addMinutes(5));

        // Also store a flag that there's new data
        $updateKey = "sse_update_{$this->session_id}";
        cache()->put($updateKey, true, now()->addSeconds(30));
    }

    /**
     * Check if progress is complete
     */
    public function isComplete(): bool
    {
        return in_array($this->status, [
            self::STATUS_COMPLETED,
            self::STATUS_FAILED,
            self::STATUS_CANCELLED,
        ]);
    }
}
