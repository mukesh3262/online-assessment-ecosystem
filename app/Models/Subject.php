<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\SoftDeletes;

class Subject extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'subjects';

    protected $fillable = [
        'uuid',
        'name',
        'description',
        'is_active',
    ];
    
    const ACTIVE = 1;
    const INACTIVE = 0;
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

    public function chapters()
    {
        return $this->hasMany(Chapter::class);
    }
}
