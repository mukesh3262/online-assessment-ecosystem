<?php

declare(strict_types=1);

namespace App\Http\Resources\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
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
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => "{$this->first_name} {$this->last_name}",
            'assessment_class' => $this->assessment_class,
            'school_name' => $this->school_name,
            'username' => $this->username,
            'email' => $this->email,
            'locale' => $this->locale,
            'is_active' => [
                'id' => $this->uuid,
                'isActive' => (bool) $this->is_active,
            ],
            'isd_code' => $this->isd_code,
            'mobile' => $this->mobile,
            'profile_photo' => $this->profile_photo,
            'profile_photo_url' => $this->profile_photo_url,
            'created_at' => $this->created_at->toIso8601String(),
            'updated_at' => $this->updated_at->toIso8601String(),
            'email_verified_at' => $this->email_verified_at,
            'mobile_verified_at' => $this->mobile_verified_at,
            'exam_count' => $this->exam_attendees_count ?? 0,
            'action' => ['id' => $this->uuid],
        ];
    }
}
