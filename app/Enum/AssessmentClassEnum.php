<?php

namespace App\Enum;

use App\Models\AssessmentClass;

enum AssessmentClassEnum: string
{
    case XII = 'XII';
    case X = 'X';

    public static function toArray(): array
    {
        // Try to get from database first, fallback to enum if database is empty
        try {
            $dbClasses = AssessmentClass::getForDropdown();
            if (!empty($dbClasses)) {
                return $dbClasses;
            }
        } catch (\Throwable $e) {
            // Fallback to enum if database is not available or empty
        }
        
        return collect(self::cases())->map(fn($case) => ['label' => $case->value, 'value' => $case->value])->toArray();
    }

    public static function getValue($value): array
    {
        if (empty($value)) {
            return [];
        }
        return collect(self::toArray())->where('value', $value)->first() ?? [];
    }

    public static function getLabel($value): string|null
    {
        if (empty($value)) {
            return null;
        }
        
        $result = collect(self::toArray())->where('value', $value)->first();
        return $result['label'] ?? $value ?? null;
    }
}
