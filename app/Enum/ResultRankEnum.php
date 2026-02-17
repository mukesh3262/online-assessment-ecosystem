<?php

namespace App\Enum;

enum ResultRankEnum: string
{
    case DATE = ['value' => 'updated_at', 'direction' => 'desc', 'label' => 'Date'];
    case SCORE = ['value' => 'score', 'direction' => 'desc', 'label' => 'Score'];
    case RANK = ['value' => 'rank', 'direction' => 'desc', 'label' => 'Rank'];
    case PERCENTAGE = ['value' => 'percentage', 'direction' => 'desc', 'label' => 'Percentage'];

    public static function toArray(): array
    {
        return collect(self::cases())->map(fn($case) => [
            'direction' => @$case->value['direction'] ?? $case->direction,
            'label' => @$case->value['label'] ?? $case->label,
            'value' => @$case->value['value'] ?? $case->value
        ])->toArray();
    }

    public static function getValue($value): array
    {
        return collect(self::toArray())->where('value', $value)->first();
    }

    public static function values(): array
    {
        return collect(self::cases())->pluck('value.value')->toArray();
    }

    public static function valueByName($name): array|null
    {
        return collect(self::cases())->where('name', $name)->value('value');
    }
}
