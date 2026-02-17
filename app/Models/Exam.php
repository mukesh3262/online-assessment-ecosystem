<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Exam extends Model
{
    use HasFactory, HasUuids, SoftDeletes, LogsActivity;

    const TYPE_MOCK = 'mock';
    const TYPE_LIVE = 'live';

    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';

    const EXAM_STATUS_SCHEDULED = 'scheduled';
    const EXAM_STATUS_COMPLETED = 'completed';
    const EXAM_STATUS_ACTIVE = 'active';
    const EXAM_STATUS_PAUSED = 'paused';
    const EXAM_STATUS_CANCELLED = 'cancelled';

    protected $fillable = [
        'uuid',
        'code',
        'name',
        'start_date',
        'end_date',
        'duration',
        'type',
        'assessment_class',
        'attachment',
        'overview',
        'instructions',
        'question_format',
        'exam_status',
        'verification_status',
        'rejection_reason',
        'positive_marks',
        'negative_marks',
        'not_attempted_marks',
        'is_marking_by_exam',
        'is_rank_calculated',
        'passing_marks',
        'is_partial_marks'
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array
     */
    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'duration' => 'integer',
        'is_marking_by_exam' => 'boolean',
        'is_rank_calculated' => 'boolean',
        'is_partial_marks' => 'boolean',
    ];

    protected static function boot()
    {
        parent::boot();

        // When creating a new record
        static::creating(function ($model) {
            if (!$model->code) {
                $model->code = static::generateSerialNumber();
            }
        });
    }

    /**
     * Generate unique serial number
     *
     * @return string
     */
    private static function generateSerialNumber()
    {
        $lastSerial = static::withTrashed()->orderBy('id', 'desc')->value('code') ?? 'E-0000';
        $lastNumber = (int) str_replace('E-', '', $lastSerial);

        $number = $lastNumber + 1;
        // Generate the new serial number with padding
        return 'E-' . str_pad((string) $number, 4, '0', STR_PAD_LEFT);
    }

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

    protected function attachmentUrl(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->attachment  ? Storage::url('/exam/'.$this->attachment) : asset("/storage/user/{$this->attachment}"),
        );
    }

    public function examQuestions(): HasMany
    {
        return $this->hasMany(ExamQuestion::class);
    }

    public function examAttendees(): HasMany
    {
        return $this->hasMany(ExamAttendee::class);
    }

    public function questions(): HasManyThrough
    {
        return $this->hasManyThrough(Question::class, ExamQuestion::class, 'exam_id', 'id', 'id', 'question_id');
    }

    public function attendees(): HasManyThrough
    {
        return $this->hasManyThrough(User::class, ExamAttendee::class, 'exam_id', 'id', 'id', 'user_id');
    }

    public function getExamLocks(): HasMany
    {
        return $this->hasMany(ExamLock::class);
    }

    /**
     * Check if the exam is editable
     *
     * @return bool
     */
    public function isEditable(): bool
    {
        // Exam is editable if it's not locked and the start date is not imminent
        return !$this->getExamLocks()->exists() && $this->start_date > now()->addDay();
    }

    public function histories(): HasMany
    {
        return $this->hasMany(ExamHistory::class);
    }

    public function getTotalStudentsAttribute()
    {
        return $this->examAttendees->where('exam_submitted', 1)->count();
    }

    public function getExamScoreAttribute()
    {
        $totalScore = $this->examAttendees->where('exam_submitted', 1)->sum('score');
        $totalMaxScore = $this->examAttendees->where('exam_submitted', 1)->first();
        $attendeesCount = $this->examAttendees->where('exam_submitted', 1)->count();
        if ($attendeesCount > 0) {
            $averageScore = ($totalScore / $attendeesCount) . '/' . $totalMaxScore->total_score;
        } else {
            $averageScore = '0/0';
        }

        return $averageScore;
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('exam')
            ->logOnly([
                'code',
                'name',
                'start_date',
                'end_date',
                'duration',
                'type',
                'assessment_class',
                'attachment',
                'overview',
                'instructions',
                'question_format',
                'exam_status',
                'verification_status',
                'rejection_reason',
                'positive_marks',
                'negative_marks',
                'not_attempted_marks',
                'passing_marks'
            ])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function getDescriptionForEvent(string $eventName): string
    {
        return "Exam has been {$eventName}";
    }
}
