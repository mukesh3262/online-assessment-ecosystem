<?php

declare(strict_types=1);

namespace App\Pipelines\Frontend\Exam;

use Closure;

class FilterPipeline
{
    public function __construct(public $filters) {}

    public function handle($builder, Closure $next)
    {
        if (empty($this->filters)) {
            return $next($builder);
        }

        $builder->where(function ($query) use ($builder) {

            foreach ($this->filters as ['column' => $column, 'value' => $value]) {
                if (empty($value)) {
                    continue;
                }
                // If the filter should be applied on the 'exams' relationship
                if ($column === 'type') {
                    // Only apply whereHas if the model has relation 'exam'
                    $model = $builder->getModel();
    
                    if (method_exists($model, 'exam')) {
                        $query->whereHas('exam', function ($q) use ($value) {
                            is_array($value) ? $q->whereIn('type', $value) : $q->where('type', $value);
                        });
                    } else {
                        // Direct filter on 'type' column in the current model (Exam)
                        is_array($value) ? $query->whereIn('type', $value) : $query->where('type', $value);
                    }
                    continue;
                }
                
                // dd($query->toSql());
                match ($column) {
                    // 'type' => is_array($value) ? $query->whereIn($column, $value) : $query->where($column, $value),
                    'status' => $query->where($column, $value),
                    'exam_status' => $this->handleExamStatusFilter($query, $value),
                    'start_date' => $query->whereBetween($column, $value),
                    'created_at' => $query->whereBetween($column, $value),
                    'updated_at' => $query->whereBetween($column, $value),
                    default => $query->whereLike($column, "%{$value}%"),
                };
            }
        });

        return $next($builder);
    }

    private function handleExamStatusFilter($query, $value)
    {
        // Special handling for exam status filtering to account for time-based transitions
        if ($value === 'scheduled') {
            // For scheduled exams, show:
            // 1. Exams that are truly scheduled (future start date)
            // 2. Exams that should be active now but may not have updated status yet
            $query->where(function ($q) {
                $q->where(function ($subQ) {
                    // Show scheduled exams that haven't started
                    $subQ->where('exam_status', 'scheduled')
                         ->where('start_date', '>', now('Asia/Kolkata'));
                })->orWhere(function ($subQ) {
                    // Show exams that should be available now (either scheduled or active)
                    $subQ->whereIn('exam_status', ['scheduled', 'active'])
                         ->where('start_date', '<=', now('Asia/Kolkata'))
                         ->where('end_date', '>=', now('Asia/Kolkata'));
                });
            });
        } elseif ($value === 'active') {
            // For active exams, include those that should be active based on time
            $query->where(function ($q) {
                $q->where('exam_status', 'active')
                  ->orWhere(function ($subQ) {
                      // Include scheduled exams that should be active now
                      $subQ->where('exam_status', 'scheduled')
                           ->where('start_date', '<=', now('Asia/Kolkata'))
                           ->where('end_date', '>=', now('Asia/Kolkata'));
                  });
            });
        } else {
            // Default behavior for other statuses
            $query->where('exam_status', $value);
        }
    }
}
