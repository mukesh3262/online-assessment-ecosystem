<?php

declare(strict_types=1);

namespace App\Pipelines\Admin\User;

use Carbon\Carbon;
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
                    'assessment_class' => $query->where($column, $value),
                    'school_name' => $query->whereLike($column, "%{$value}%"),
                    'is_active' => $query->where($column, filter_var($value, FILTER_VALIDATE_BOOLEAN)),
                    'created_at' => $query->whereBetween($column, $value),
                    'full_name' => $query->where(function ($innerQry) use ($value) {
                        $innerQry->whereLike('first_name', "%{$value}%")
                            ->orWhereLike('last_name', "%{$value}%");
                    }),
                    default => $query->whereLike($column, "%{$value}%"),
                };
            }
        });

        return $next($builder);
    }
}
