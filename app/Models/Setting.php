<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    /** @use HasFactory<\Database\Factories\SettingFactory> */
    use HasFactory;

    protected $table = 'settings';
    const IS_ACTIVE = 1;
    const IS_NOT_ACTIVE = 0;
    
    protected $fillable = [
        'key',
        'values',
        'is_active'
    ];

    protected function casts(): array
    {
        return [
            'values' => 'array',
        ];
    }
}
