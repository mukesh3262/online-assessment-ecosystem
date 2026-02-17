<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enum\ExamStatusEnum;
use App\Enum\ExamTypeEnum;
use App\Enum\QuestionTypeEnum;
use App\Enum\QuestionVerificationStatusEnum;
use App\Models\Exam;
use App\Models\QuestionOption;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExamResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $this->loadMissing(['questions', 'attendees', 'histories', 'examAttendees']);
        
        $examQuestionsMarks = $this->questions()
            ->select([
                'questions.uuid',
                'questions.question',
                'exam_questions.positive_marks',
                'exam_questions.negative_marks',
                'exam_questions.not_attempted_marks'
            ])
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->uuid,
                    'question' => $item->question,
                    'positive_marks' => (float) $item->positive_marks,
                    'negative_marks' => (float) $item->negative_marks,
                    'not_attempted_marks' => (float) $item->not_attempted_marks,
                ];
            });

        return [
            'id' => $this->uuid,
            'code' => $this->code,
            'name' => $this->name,
            'start_date' => $this->start_date,
            'end_date' => $this->end_date,
            'duration' => $this->duration,
            'type' => ExamTypeEnum::getValue($this->type),
            'attachment' => $this->attachment,
            'attachment_url' => $this->attachment_url,
            'overview' => $this->overview,
            'instructions' => $this->instructions,
            // 'question_format' => $this->question_format,
            'exam_status' => ExamStatusEnum::getValue($this->exam_status),
            'verification_status' => QuestionVerificationStatusEnum::getValue($this->verification_status),
            'rejection_reason' => $this->rejection_reason,
            'questions' => $this->questions?->map(function ($item) {
                return $item->only(['uuid', 'positive_marks']);
            }),
            'attendees' => $this->attendees?->map(function ($item) {
                return $item->only(['uuid']);
            }),
            'total_students' => $this->getTotalStudentsAttribute(),
            'total_score' => $this->getExamScoreAttribute(),
            'positive_marks' => (float) $this->positive_marks,
            'negative_marks' => (float) $this->negative_marks,
            'is_marking_by_exam' => $this->is_marking_by_exam,
            'is_partial_marks' => $this->is_partial_marks,
            'not_attempted_marks' => (float) $this->not_attempted_marks,
            'passing_marks' => (float) $this->passing_marks,
            'exam_questions_marks' => $examQuestionsMarks,
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
            'action' => ['id' => $this->uuid],
        ];
    }
}
