<?php

declare(strict_types=1);

namespace App\Pipelines\Admin\Common;

use Closure;

class SortPipeline
{
    public function __construct(protected $sort) {}

    public function handle($builder, Closure $next)
    {
        $sort = $this->sort;

        if (empty($sort)) {
            return $next($builder->orderByDesc('id'));
        }

        [$column, $sortBy] = [key($sort), reset($sort)];

        // Handle special cases for computed/concatenated fields
        if ($column === 'full_name') {
            return $next($builder->orderBy('first_name', $sortBy)->orderBy('last_name', $sortBy));
        }

        return $next($builder->orderBy($column, $sortBy));
    }
}
