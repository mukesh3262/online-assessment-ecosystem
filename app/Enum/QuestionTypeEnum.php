<?php

namespace App\Enum;

enum QuestionTypeEnum: string
{
    case MCQ = 'mcq';
    case BLANKS = 'blanks';

    public function label(): string
    {
        return match($this) {
            self::MCQ => 'MCQ',
            self::BLANKS => 'Fill-in-blank',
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

    public static function values(): array
    {
        return collect(self::cases())->pluck('value')->toArray();
    }

    public static function valueByName($name): ?array
    {
        $case = collect(self::cases())->firstWhere('name', $name);
        return $case ? ['value' => $case->value, 'label' => $case->label()] : null;
    }
}
