<?php

namespace App\Enum;

use App\Models\Exam;

enum ExamStatusEnum: string
{
    case SCHEDULED = 'scheduled';
    case COMPLETED = 'completed';
    case ACTIVE = 'active';
    // case PAUSED = 'paused';
    // case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match($this) {
            self::SCHEDULED => 'Scheduled',
            self::COMPLETED => 'Completed',
            self::ACTIVE => 'Active',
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

    public static function statusToRoute(): array
    {
        return [
            Exam::EXAM_STATUS_ACTIVE => 'ongoing',
            Exam::EXAM_STATUS_COMPLETED => 'past',
            Exam::EXAM_STATUS_SCHEDULED => 'upcoming',
        ];
    }

    public static function routeToStatus(): array
    {
        return [
            'ongoing' => Exam::EXAM_STATUS_ACTIVE,
            'past' => Exam::EXAM_STATUS_COMPLETED,
            'upcoming' => Exam::EXAM_STATUS_SCHEDULED,
        ];
    }
}
