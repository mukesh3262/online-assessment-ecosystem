<?php

namespace App\Enum;

enum ExamSortByFilterEnum: string
{
    case OLD_TO_NEW = ['name' => 'created_at', 'value' => 'asc', 'label' => 'Oldest to Newest'];
    case NEW_TO_OLD = ['name' => 'created_at', 'value' => 'desc', 'label' => 'Newest to Oldest'];
    case EXAM_NAME_ASC = ['name' => 'name', 'value' => 'asc', 'label' => 'Name Ascending (A → Z)'];
    case EXAM_NAME_DESC = ['name' => 'name', 'value' => 'desc', 'label' => 'Name Descending (Z → A)'];

    public static function toArray(): array
    {
        return collect(self::cases())->map(fn($case) => [
            'name' => @$case->value['name'] ?? $case->name,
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
