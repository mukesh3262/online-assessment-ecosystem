<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContactUs extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'contact_us';

    const ENQUIRY_STATUS_OPEN = 'open';
    const ENQUIRY_STATUS_IN_PROGRESS = 'in_progress';
    const ENQUIRY_STATUS_RESOLVED = 'resolved';

    protected $fillable = [
        'uuid',
        'name',
        'email',
        'message',
        'enquiry_id',
        'assigned_to',
        'status',
        'notes'
    ];

    protected static function boot()
    {
        parent::boot();

        // When creating a new record
        static::creating(function ($model) {
            if (!$model->enquiry_id) {
                $model->enquiry_id = static::generateSerialNumber();
            }
        });
    }

    private static function generateSerialNumber()
    {
        // Get the last record
        $lastNumber = static::max('id') ?? 0;
        $number = $lastNumber + 1;
        $nextEnquiryId = str_pad((string) $number, 3, '0', STR_PAD_LEFT);
        return $nextEnquiryId;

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
    
    public function assignedTo()
    {
        return $this->belongsTo(Admin::class, 'assigned_to');
    }
    
}
