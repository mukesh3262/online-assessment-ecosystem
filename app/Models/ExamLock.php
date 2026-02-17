<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExamLock extends Model
{
    use HasFactory, HasUuids;

    public $timestamps = false;

    protected $table = 'exam_lock';

    protected $fillable = ['uuid', 'exam_id', 'locked_by', 'action', 'created_at'];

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

    public function exam(): BelongsTo {
        return $this->belongsTo(Exam::class, 'exam_id');
    }

    public function user(): BelongsTo {
        return $this->belongsTo(Admin::class, 'locked_by');
    }
}
