<?php

declare(strict_types=1);

namespace App\Pipelines\Admin\QuestionUpload;

use Closure;

class FilterPipeline
{
    public function __construct(public $filters) {}

    public function handle($builder, Closure $next)
    {
        if (empty($this->filters)) {
            return $next($builder);
        }

        $builder->where(function ($query) {
            foreach ($this->filters as ['column' => $column, 'value' => $value]) {
                if (empty($value)) {
                    continue;
                }

                match ($column) {
                    'status' => $query->where($column, $value),
                    'created_at' => $query->whereBetween($column, $value),
                    'uploaded_by.name' => $query->whereRelation('uploadedBy', 'name', 'like', "%{$value}%"),
                    default => $query->whereLike($column, "%{$value}%"),
                };
            }
        });

        return $next($builder);
    }
}
