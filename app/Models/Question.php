<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class Question extends Model
{
    /** @use HasFactory<\Database\Factories\QuestionFactory> */
    use HasFactory, HasUuids, SoftDeletes, LogsActivity;

    const TYPE_MCQ = 'mcq';
    const TYPE_BLANKS = 'blanks';

    const STATUS_PENDING = 'pending';
    const STATUS_APPROVED = 'approved';
    const STATUS_REJECTED = 'rejected';

    protected $fillable = [
        'uuid',
        'subject_id',
        'chapter_id',
        'code',
        'type',
        'assessment_class',
        'question',
        'solution',
        'status',
        'positive_marks',
        'negative_marks',
        'not_attempted_marks',
        'rejection_reason',
        'is_active',
        'sub_topic',
        'complexity',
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
    public static function generateSerialNumber()
    {
        return \DB::transaction(function () {
            // Get the highest number from existing codes
            $lastSerial = static::withTrashed()
                ->where('code', 'REGEXP', '^Q-[0-9]+$')
                ->orderByRaw('CAST(SUBSTRING(code, 3) AS UNSIGNED) DESC')
                ->lockForUpdate()
                ->value('code');
            
            if ($lastSerial) {
                $lastNumber = (int) str_replace('Q-', '', $lastSerial);
                $number = $lastNumber + 1;
            } else {
                $number = 1;
            }
            
            // Generate the new serial number with padding
            $newCode = 'Q-' . str_pad((string) $number, 4, '0', STR_PAD_LEFT);
            
            // Double-check uniqueness within transaction
            $retries = 0;
            while (static::withTrashed()->where('code', $newCode)->exists() && $retries < 10) {
                $number++;
                $newCode = 'Q-' . str_pad((string) $number, 4, '0', STR_PAD_LEFT);
                $retries++;
            }
            
            if ($retries >= 10) {
                throw new \Exception('Unable to generate unique question code after 10 attempts');
            }
            
            return $newCode;
        });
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

    public function options()
    {
        return $this->hasMany(QuestionOption::class, 'question_id');
    }

    public function answer()
    {
        return $this->hasOne(QuestionAnswer::class, 'question_id');
    }

    public function tags()
    {
        return $this->hasMany(QuestionTag::class, 'question_id');
    }

    public function subject()
    {
        return $this->belongsTo(Subject::class);
    }

    public function chapter()
    {
        return $this->belongsTo(Chapter::class);
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('question')
            ->logOnly([
                'subject_id',
                'code',
                'type',
                'assessment_class',
                'question',
                'solution',
                'status',
                'positive_marks',
                'negative_marks',
                'not_attempted_marks',
                'rejection_reason',
                'is_active',
            ])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    public function getDescriptionForEvent(string $eventName): string
    {
        return "Question has been {$eventName}";
    }
}
