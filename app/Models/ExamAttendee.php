<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ExamAttendee extends Model
{
    use HasUuids;

    const EXAM_SUBMITTED = 1;
    const EXAM_NOT_SUBMITTED = 0;
    
    protected $fillable = [
        'uuid',
        'exam_id',
        'user_id',
        'questions',
        'attempted',
        'answered',
        'not_answered',
        'marked_for_review',
        'correct_answers',
        'incorrect_answers',
        'positive_marks',
        'negative_marks',
        'not_attempted_marks',
        'rank',
        'score',
        'total_score',
        'percentage',
        'time_taken',
        'tab_change_count',
        'exam_submitted'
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

    public function exam()
    {
        return $this->belongsTo(Exam::class);
    }

    public function examAttemptAnswers()
    {
        return $this->hasMany(ExamAttemptAnswer::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

}
