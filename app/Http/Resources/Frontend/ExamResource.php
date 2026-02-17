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

class ExamResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {

        $this->loadMissing(['attendees','examAttendees']);

        return [
            'id' => $this->uuid,
            'code' => $this->code,
            'name' => $this->name,
            'start_date_formatted' => $this->start_date ? $this->start_date->format('Y-m-d\TH:i:s') : null,
            'end_date_formatted' => $this->end_date ? $this->end_date->format('Y-m-d\TH:i:s') : null,
            'start_date' => $this->start_date ? $this->start_date->format('d M, Y, h:i A') : null,
            'end_date' => $this->end_date ? $this->end_date->format('d M, Y, h:i A') : null,
            'duration' => $this->duration,
            'type' => ExamTypeEnum::getValue($this->type),
            'attachment' => $this->attachment,
            'attachment_url' => $this->attachment_url,
            'exam_status' => ExamStatusEnum::getValue($this->exam_status)['label'],
            'route_type' => match ($this->exam_status) {
                'active' => 'ongoing',
                'completed' => 'past',
                default => 'upcoming',
            },
            'total_students' => $this->getTotalStudentsAttribute(),
            'total_attendees' => $this->attendees()->count(),
            'is_participating' => auth()->check() ? $this->examAttendees->where('user_id', auth()->id())->isNotEmpty() : false,
            'participation_badge' => auth()->check() && $this->examAttendees->where('user_id', auth()->id())->isNotEmpty() 
                ? ($this->exam_status === 'completed' ? 'Participated' : 'Participating')
                : null,
        ];
    }
}
