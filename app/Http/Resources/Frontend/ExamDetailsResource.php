<?php

declare(strict_types=1);

namespace App\Http\Resources\Frontend;

use App\Enum\ExamStatusEnum;
use App\Enum\ExamTypeEnum;
use App\Enum\QuestionTypeEnum;
use App\Enum\QuestionVerificationStatusEnum;
use App\Models\Exam;
use App\Models\QuestionOption;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExamDetailsResource extends JsonResource
{
    public static $wrap = null;
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $totalQuestions = $this->questions->count();
        $totalMarks = $this->is_marking_by_exam
                    ?  $totalQuestions * $this->positive_marks
                    : $this->examQuestions->sum('positive_marks');

        $hasNegativeMarking = $this->is_marking_by_exam
        ? $this->negative_marks != 0
        : $this->examQuestions->contains(fn($q) => $q->negative_marks != 0);  

        $durationInSeconds = $this->duration; // 1745245800 - 1745236800 = 9000 seconds
        $hours = floor($durationInSeconds / 3600);
        $minutes = floor(($durationInSeconds % 3600) / 60);
        $formattedDuration = "{$hours}h {$minutes}m";

        $subjects = $this->questions
            ->load('subject') // eager load subject to avoid N+1
            ->pluck('subject.name')
            ->filter() // remove nulls if any
            ->unique()
            ->values()
            ->implode(', ');

        return [
            'id' => $this->uuid,
            'code' => $this->code,
            'name' => $this->name,
            'start_date' => $this->start_date ? $this->start_date->format('d, M y') : null,
            'end_date' => $this->end_date ? $this->end_date->format('d, M y') : null,
            'start_date_time' => $this->start_date ? $this->start_date->format('Y-m-d\TH:i:s') : null,
            'end_date_time' => $this->end_date ? $this->end_date->format('Y-m-d\TH:i:s') : null,
            'exam_time' => ($this->start_date && $this->end_date) ? $this->start_date->format('h:i A') . ' to ' . $this->end_date->format('h:i A') : null,
            'duration' => $formattedDuration,
            'type' => ExamTypeEnum::getValue($this->type),
            'attachment' => $this->attachment,
            'attachment_url' => $this->attachment_url,
            'overview' => $this->overview,
            'instructions' => $this->instructions,
            'question_format' => $this->question_format,
            'exam_status' => ExamStatusEnum::getValue($this->exam_status)['label'],
            'verification_status' => QuestionVerificationStatusEnum::getValue($this->verification_status)['label'],
            'rejection_reason' => $this->rejection_reason,
            'total_questions' =>  $totalQuestions,
            'total_marks' => $totalMarks,
            'has_negative_marking' => $hasNegativeMarking,
            'is_marking_by_exam' => $this->is_marking_by_exam,
            'positive_marks' => $this->is_marking_by_exam ? (float) $this->positive_marks : NULL,
            'negative_marks' => $this->is_marking_by_exam ? (float) $this->negative_marks : NULL,
            'not_attempted_marks' => $this->is_marking_by_exam ? (float) $this->not_attempted_marks : NULL,
            'subjects' => $subjects,
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
            'action' => ['id' => $this->uuid],
        ];
    }
}
