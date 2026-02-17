<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enum\QuestionTypeEnum;
use App\Enum\QuestionVerificationStatusEnum;
use App\Models\QuestionOption;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QuestionResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $this->loadMissing(['options', 'answer', 'tags', 'subject', 'chapter']);

        return [
            'id' => $this->uuid,
            'subject_id' => $this->subject_id,
            'subject' => $this->subject ? [
                'id' => $this->subject->id,
                'name' => $this->subject->name,
            ] : null,
            'chapter_id' => $this->chapter_id,
            'chapter' => $this->chapter ? [
                'id' => $this->chapter->id,
                'name' => $this->chapter->name,
            ] : null,
            'sub_topic' => $this->sub_topic,
            'complexity' => $this->complexity,
            'code' => $this->code,
            'question' => $this->question,
            'type' => QuestionTypeEnum::getValue($this->type),
            'status' => QuestionVerificationStatusEnum::getValue($this->status),
            'options' => $this->options->map(function ($option, $i) {
                $optionLabels = ['A', 'B', 'C', 'D', 'E'];
                return [
                    'id' => $option->uuid,
                    'label' => $optionLabels[$i] ?? $i,
                    'option' => $option->option,
                    'value' => $option->option, // Keep both for compatibility
                    'is_correct' => $option->is_correct == 1,
                    'is_file' => $option->type == QuestionOption::TYPE_IMAGE,
                    'file_url' => $option->type == QuestionOption::TYPE_IMAGE ? $option->file_url : null,
                ];
            }),
            'answer' => $this->answer ? [
                'id' => $this->answer->uuid,
                'answer' => $this->answer->answer, // Main field
                'correct_answer' => $this->answer->answer, // Compatibility
                'alternative_answer' => $this->answer->alternative_answer,
                'is_case_sensitive' => $this->answer->is_case_sensitive == 1,
                'case_sensitive' => $this->answer->is_case_sensitive == 1, // Compatibility
            ] : null,
            'positive_marks' => (float) $this->positive_marks,
            'negative_marks' => (float) $this->negative_marks,
            'not_attempted_marks' => (float) $this->not_attempted_marks,
            'solution' => $this->solution,
            'rejection_reason' => $this->rejection_reason,
            'tags' => $this->tags->implode('tag', ', '),
            'is_active' => [
                'id' => $this->uuid,
                'isActive' => (bool) $this->is_active,
            ],
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
            'action' => ['id' => $this->uuid],
        ];
    }
}
