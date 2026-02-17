<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

class QuestionOption extends Model
{
    use HasFactory, HasUuids;

    const TYPE_TEXT = 'text';
    const TYPE_IMAGE = 'image';

    protected $fillable = [
        'uuid',
        'question_id',
        'option',
        'type',
        'order',
        'is_correct',
    ];

    protected $appends = ['file_url'];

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
 
    protected function fileUrl(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->type === self::TYPE_IMAGE ? Storage::url('/question/options/'.$this->attachment) : asset("/storage/question/options/{$this->option}") ,
        );
    }
    
}
