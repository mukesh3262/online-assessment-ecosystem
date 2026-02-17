<?php

namespace App\Enum;

use App\Models\Question;

enum QuestionVerificationStatusEnum: string
{
    case PENDING = 'pending';
    case APPROVED = 'approved';
    case REJECTED = 'rejected';

    public function label(): string
    {
        return match($this) {
            self::PENDING => 'Pending',
            self::APPROVED => 'Approved',
            self::REJECTED => 'Rejected',
        };
    }

    public static function toArray(): array
    {
        return collect(self::cases())->map(fn($case) => [
            'label' => $case->label(),
            'value' => $case->value
        ])->toArray();
    }

    public static function getValue($value): ?array
    {
        return collect(self::toArray())->where('value', $value)->first();
    }
    
    public static function getLabel($value): ?string
    {
        return collect(self::toArray())->where('value', $value)->value('label');
    }
}
