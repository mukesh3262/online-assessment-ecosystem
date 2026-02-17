<?php

namespace App\Enum;

use App\Models\ContactUs;

enum HelpAndSupportStatusEnum: string
{
    case OPEN = ['value' => ContactUs::ENQUIRY_STATUS_OPEN, 'label' => 'Open'];
    // case IN_PROGRESS = ['value' => ContactUs::ENQUIRY_STATUS_IN_PROGRESS, 'label' => 'In Progress'];
    case RESOLVED = ['value' => ContactUs::ENQUIRY_STATUS_RESOLVED, 'label' => 'Resolved'];

    public static function toArray(): array
    {
        return collect(self::cases())->map(fn($case) => [
            'label' => @$case->value['label'] ?? $case->name,
            'value' => @$case->value['value'] ?? $case->value
        ])->toArray();
    }

    public static function getValue($value): array|null
    {
        return collect(self::toArray())->where('value', $value)->first();
    }
}
