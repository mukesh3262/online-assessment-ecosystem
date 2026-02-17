<?php

namespace App\Http\Resources\Admin;

use App\Enum\ExamFieldEnum;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExamHistoryResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $this->loadMissing(['changeBy']);

        return [
            'id' => $this->uuid,
            'code' => $this->code,
            'exam_id' => $this->exam_id,
            'field_changed' => ExamFieldEnum::getValue($this->field_changed),
            'change_by' => $this->changeBy?->only(['name']),
            'old_value' => $this->old_value,
            'new_value' => $this->new_value,
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
            'action' => ['id' => $this->uuid],
        ];
    }
}
