<?php

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ActivityLogResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $routeName = match ($this->log_name) {
            'user' => 'admin.users.show',
            'question' => 'admin.questions.show',
            'exam' => 'admin.exams.show',
            default => '',
        };

        return [
            'id' => $this->uuid,
            'log_name' => $this->log_name,
            'description' => $this->description,
            'subject_type' => $this->subject_type,
            'event' => $this->event,
            'subject_id' => $this->subject_id ? $this->subject?->uuid : null,
            'causer_type' => $this->causer_type,
            'causer_id' => $this->causer_id,
            'performed_by' => optional($this->causer)->name ?? 'System (Automated)',
            'properties' => $this->properties,
            'route' => $routeName,
            'created_at' => $this->created_at->format('M d, Y, h:i A'),
        ];
    }
}
