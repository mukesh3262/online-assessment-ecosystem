<?php

namespace App\Enum;

use App\Models\QuestionUpload;

enum QuestionUploadStatusEnum: string
{
    case IN_QUEUE = ['value' => QuestionUpload::STATUS_IN_QUEUE, 'label' => 'In Queue'];
    case UPLOADING = ['value' => QuestionUpload::STATUS_UPLOADING, 'label' => 'Uploading'];
    case UPLOADED = ['value' => QuestionUpload::STATUS_UPLOADED, 'label' => 'Uploaded'];
    case FAILED = ['value' => QuestionUpload::STATUS_FAILED, 'label' => 'Failed'];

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
