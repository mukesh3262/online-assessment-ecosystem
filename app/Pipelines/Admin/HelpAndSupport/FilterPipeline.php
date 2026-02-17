<?php

namespace App\Pipelines\Admin\HelpAndSupport;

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
                    'created_at' => $query->whereBetween($column, $value),
                    'assigned_to.name' => $query->whereRelation('assignedTo', 'name', 'like', "%{$value}%"),
                    default => $query->whereLike($column, "%{$value}%"),
                };
            }
        });

        return $next($builder);
    }
}
