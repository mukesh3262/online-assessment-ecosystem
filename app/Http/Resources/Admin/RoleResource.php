<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RoleResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->uuid ?: $this->id, // Use UUID if available, fallback to database ID
            'name' => $this->label ?? $this->name,
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
            'no_of_sub_admins' => $this->no_of_sub_admins,
            'is_active' => [
                'id' => $this->uuid ?: $this->id,
                'isActive' => (bool) $this->is_active,
            ],
            'action' => ['id' => $this->uuid ?: $this->id],
        ];
    }
}
