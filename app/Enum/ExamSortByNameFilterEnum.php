<?php

namespace App\Enum;

enum ExamSortByNameFilterEnum: string
{
    case ASC = ['value' => 'asc', 'label' => 'Ascending (A → Z)'];
    case DESC = ['value' => 'desc', 'label' => 'Descending (Z → A)'];

    public static function toArray(): array
    {
        return collect(self::cases())->map(fn($case) => [
            'label' => @$case->value['label'] ?? $case->name,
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
