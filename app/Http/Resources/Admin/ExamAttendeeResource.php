<?php

namespace App\Http\Resources\Admin;

use App\Enum\ExamTypeEnum;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExamAttendeeResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $this->loadMissing(['exam', 'user']);

        $totalRanks = $this->exam ? $this->exam->attendees()->count() : 0;

        return [
            'id' => $this->uuid,
            'exam_id' => $this->exam?->only(['name', 'passing_marks']),
            'user_id' => $this->user?->only(['full_name', 'assessment_class']),
            'questions' => $this->questions,
            'attempted' => $this->attempted,
            'answered' => $this->answered,
            'not_answered' => $this->not_answered,
            'marked_for_review' => $this->marked_for_review,
            'correct_answers' => $this->correct_answers,
            'incorrect_answers' => $this->incorrect_answers,
            'positive_marks' => $this->positive_marks,
            'negative_marks' => $this->negative_marks,
            'not_attempted_marks' => $this->not_attempted_marks,
            'rank' => $this->rank,
            'total_ranks' => $totalRanks,
            'score' => $this->score,
            'total_score' => $this->total_score,
            'percentage' => $this->percentage,
            'time_taken' => $this->time_taken,
            'exam_submitted' => $this->exam_submitted,
        ];
    }
}
