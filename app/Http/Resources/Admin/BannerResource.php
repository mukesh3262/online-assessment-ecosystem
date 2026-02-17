<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BannerResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->uuid,
            'title' => $this->title,
            'attachment' => $this->attachment,
            'attachment_url' => $this->attachment_url,
            'added_by' => $this->addedBy?->only(['name']),
            'target_location' => $this->target_location,
            'description' => $this->description,
            'is_active' => [
                'id' => $this->uuid,
                'isActive' => (bool) $this->is_active,
            ],
            'created_at' => $this->created_at->toIso8601String(),
            'action' => ['id' => $this->uuid],
        ];
    }
}
