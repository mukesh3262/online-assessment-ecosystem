<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Spatie\Permission\Models\Role as SpatieRole;

class Role extends SpatieRole
{
    /** @use HasFactory<\Database\Factories\RoleFactory> */
    use HasFactory, HasUuids;

    public const ROLE_SUPER_ADMIN = 'super admin';

    public const ROLE_DEVELOPER = 'developer';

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
        return 'uuid'; // Keep UUID as primary, handle fallback in resolveRouteBinding
    }

    /**
     * Retrieve the model for a bound value.
     * Try UUID first, then fallback to database ID
     */
    public function resolveRouteBinding($value, $field = null)
    {
        // Try UUID first (standard behavior)
        $model = $this->where('uuid', $value)->first();

        if (!$model && is_numeric($value)) {
            // Fallback to database ID if UUID fails and value is numeric
            $model = $this->where('id', $value)->first();
        }

        return $model;
    }

    public function scopeExcludeDefaultRoles(Builder $query): void
    {
        $query->whereNotIn('name', [self::ROLE_SUPER_ADMIN, self::ROLE_DEVELOPER]);
    }
}
