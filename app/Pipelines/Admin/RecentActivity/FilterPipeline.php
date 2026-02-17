<?php

declare(strict_types=1);

namespace App\Pipelines\Admin\RecentActivity;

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
                    'created_at' => $query->whereBetween($column, $value),
                    'performed_by' => $query->whereHas('causer', function ($q) use ($value) {
                        $q->where('name', 'LIKE', "%{$value}%");
                    }),
                    'subject_id' => $query->whereHas('subject', function ($q) use ($value) {
                        $q->withTrashed()->where('uuid', $value);
                    }),
                    default => $query->whereLike($column, "%{$value}%"),
                };
            }
        });

        return $next($builder);
    }
}
