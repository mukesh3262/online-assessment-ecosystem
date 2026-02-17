<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class QuestionUpload extends Model
{
    use HasUuids;

    const STATUS_IN_QUEUE = 'in_queue';
    const STATUS_UPLOADING = 'uploading';
    const STATUS_UPLOADED = 'uploaded';
    const STATUS_FAILED = 'failed';

    protected $fillable = [
        'uuid',
        'name',
        'file',
        'uploaded_by_id',
        'status',
        'errors',
        'statistics',
        'started_at',
        'completed_at',
        // Partial import tracking fields
        'total_rows',
        'successful_rows',
        'failed_rows',
        'skipped_rows',
        'updated_rows',
        'recoverable_errors',
        'import_options',
        'duplicate_handling',
        'continue_on_error',
        'failed_rows_file',
        'failed_rows_data',
        'resume_data',
        'last_processed_row',
        'can_resume',
        'corrected_errors',
        'correction_attempts',
        'processing_time',
        'batch_size',
    ];

    protected $casts = [
        'statistics' => 'array',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    /**
     * Returns an array of unique identifiers for the model.
     *
     * By default, this includes the "uuid" field
     *
     * @return array<string>
     */
    public function uniqueIds()
    {
        return ['uuid'];
    }

    /**
     * Get the route key for the model.
     *
     * @return string
     */
    public function getRouteKeyName()
    {
        return 'uuid';
    }

    protected function fileUrl(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->file ? Storage::url("question/uploads/{$this->file}") : null,
        );
    }
    public function uploadedBy()
    {
        return $this->belongsTo(Admin::class, 'uploaded_by_id');
    }
}
