<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class Banner extends Model
{
    /** @use HasFactory<\Database\Factories\BannerFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    protected $fillable = [
        'uuid',
        'title',
        'attachment',
        'description',
        'target_location',
        'added_by_id',
        'is_active',
    ];

    /**
     * Returns an array of unique identifiers for the model.
     *
     * By default, this includes the "uuid" field
     *
     * @return array<string>
     */
    public function uniqueIds()
    {
        return ['uuid'];
    }

    /**
     * Get the route key for the model.
     *
     * @return string
     */
    public function getRouteKeyName()
    {
        return 'uuid';
    }

    protected function attachmentUrl(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->attachment  ? Storage::url('/banner/'.$this->attachment) : asset("/storage/user/{$this->attachment}"),
        );
    }

    public function addedBy()
    {
        return $this->belongsTo(Admin::class, 'added_by_id');
    }
}
