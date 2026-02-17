<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use App\Enum\QuestionUploadStatusEnum;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class QuestionUploadResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $this->loadMissing(['uploadedBy']);

        return [
            'id' => $this->uuid,
            'name' => $this->name,
            'file' => $this->file,
            'file_url' => $this->file_url,
            'uploaded_by' => $this->uploadedBy?->only(['name']),
            'status' => QuestionUploadStatusEnum::getValue($this->status),
            'errors' => $this->errors && is_array(json_decode($this->errors, true)) ? json_decode($this->errors, true) : $this->errors,
            'statistics' => $this->statistics,
            'started_at' => $this->started_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
            'action' => ['id' => $this->uuid],
        ];
    }
}
