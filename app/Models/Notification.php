<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Notification extends Model
{
    use HasFactory, HasUuids;

    protected $table = 'notifications';
    protected $fillable = [
        'uuid',
        'receiver_type',
        'receiver_id',
        'target_type',
        'target_id',
        'title',
        'message',
        'is_read',
    ];

    const UNREAD = 0;
    const READ = 1;

    const STUDENT = 'student';
    const ADMIN = 'admin';

    const NEW_EXAM = 'new_exam';
    const REMIND_EXAM = 'remind_exam';
    const RESULT_PUBLISH = 'result_publish';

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

    public function markAsRead()
    {
        $this->is_read = self::READ;
        $this->save();
    }

    public static function markAllAsReadForUser($userId)
    {
        self::where('receiver_id', $userId)->update(['is_read' => self::READ]);
    }
}
