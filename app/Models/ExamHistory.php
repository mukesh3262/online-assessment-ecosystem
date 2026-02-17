<?php

namespace App\Models;

use Google\Service\Dfareporting\Ad;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExamHistory extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'exam_histories';

    protected $fillable = [
        'uuid',
        'code',
        'exam_id',
        'change_by',
        'field_changed',
        'old_value',
        'new_value'
    ];

    protected static function boot()
    {
        parent::boot();

        // When creating a new record
        static::creating(function ($model) {
            if (!$model->code) {
                $model->code = static::generateSerialNumber();
            }
        });
    }

    /**
     * Generate unique serial number
     *
     * @return string
     */
    private static function generateSerialNumber()
    {
        // Get the last record
        $lastNumber = static::max('id') ?? 0;
        $number = $lastNumber + 1;

        // Generate the new serial number with padding
        return 'CH-' . str_pad((string) $number, 2, '0', STR_PAD_LEFT);
    }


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

    
    public function exam(): BelongsTo
    {
        return $this->belongsTo(Exam::class, 'exam_id');
    }

    public function changeBy(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'change_by');
    }

    public function addedBy()
    {
        return $this->belongsTo(Admin::class, 'change_by');
    }
}
