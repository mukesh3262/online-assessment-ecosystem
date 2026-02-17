<?php

namespace App\Enum;

enum ExamTypeEnum: string
{
    case MOCK = 'mock';
    case LIVE = 'live';

    public static function toArray(): array
    {
        return collect(self::cases())->map(fn($case) => [
            'label' => $case->getLabel(),
            'value' => $case->value
        ])->toArray();
    }

    public function getLabel(): string
    {
        return match($this) {
            self::MOCK => 'Mock Test',
            self::LIVE => 'Live Test',
        };
    }

    public static function getValue($value): array|null
    {
        return collect(self::toArray())->where('value', $value)->first();
    }

    public static function values(): array
    {
        return collect(self::cases())->pluck('value')->toArray();
    }

    public static function valueByName($name): ?ExamTypeEnum
    {
        return collect(self::cases())->where('name', $name)->first();
    }

    public static function getLabelByValue($value): string|null
    {
        return collect(self::toArray())->where('value', $value)->value('label');
    }
}
