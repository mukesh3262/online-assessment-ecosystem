<?php

declare(strict_types=1);

namespace App\Pipelines\Admin\Question;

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
                    'is_active' => $query->where($column, filter_var($value, FILTER_VALIDATE_BOOLEAN)),
                    'tags' => $query->whereRelation('tags', 'tag', 'like', "%{$value}%"),
                    'type' => $query->where($column, $value),
                    'status' => $query->where($column, $value),
                    'created_at' => $query->whereBetween($column, $value),
                    'updated_at' => $query->whereBetween($column, $value),
                    default => $query->whereLike($column, "%{$value}%"),
                };
            }
        });

        return $next($builder);
    }
}
