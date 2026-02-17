<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;


class ExamAttemptAnswer extends Model
{
    use HasUuids;

    protected $fillable = [
        'uuid',
        'exam_attendee_id',
        'question_id',
        'given_option_id',
        'given_text_answer',
        'is_attempted',
        'is_answered',
        'marked_for_review',
        'is_correct',
        'correct_answer',
        'marks_obtained',
        'time_spent',
        'answered_at',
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

    public function question()
    {
        return $this->belongsTo(Question::class);
    }
}