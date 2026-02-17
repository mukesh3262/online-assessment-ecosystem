<?php

declare(strict_types=1);

namespace App\Pipelines;

class UserFilterPipeline
{
    public function __construct(protected array $filters = [])
    {
    }

    public function handle($query, $next)
    {
        if (!empty($this->filters)) {
            $orConditions = [];
            $andConditions = [];

            foreach ($this->filters as $filter) {
                if (!isset($filter['column']) || !isset($filter['value'])) {
                    continue;
                }

                $column = $filter['column'];
                $operator = $filter['operator'] ?? '=';
                $value = $filter['value'];

                // Skip empty values unless explicitly checking for null/empty
                if ($value === '' && $operator !== 'is' && $operator !== 'is not') {
                    continue;
                }

                // Handle OR conditions for quick search (multiple columns)
                if ($operator === 'like' && in_array($column, ['full_name', 'email', 'mobile', 'school_name'])) {
                    if ($column === 'full_name') {
                        // Special handling for full name (concatenated field)
                        $orConditions[] = function($q) use ($value) {
                            $searchTerm = str_replace('%', '', $value);
                            $q->whereRaw("CONCAT(first_name, ' ', last_name) LIKE ?", [$value])
                              ->orWhere('first_name', 'like', $value)
                              ->orWhere('last_name', 'like', $value);
                        };
                    } else {
                        $orConditions[] = [$column, $operator, $value];
                    }
                } else {
                    // Regular AND conditions
                    switch ($column) {
                        case 'full_name':
                            $searchTerm = str_replace('%', '', $value);
                            $query->whereRaw("CONCAT(first_name, ' ', last_name) LIKE ?", ['%' . $searchTerm . '%']);
                            break;

                        case 'assessment_class':
                            if ($value !== '' && $value !== 'All') {
                                $query->where('assessment_class', $value);
                            }
                            break;

                        case 'is_active':
                            if ($value === 'true') {
                                $query->where('is_active', true);
                            } elseif ($value === 'false') {
                                $query->where('is_active', false);
                            }
                            break;

                        case 'created_at':
                            if (isset($filter['from']) && $filter['from']) {
                                $query->whereDate('created_at', '>=', $filter['from']);
                            }
                            if (isset($filter['to']) && $filter['to']) {
                                $query->whereDate('created_at', '<=', $filter['to']);
                            }
                            break;

                        default:
                            $query->where($column, $operator, $value);
                            break;
                    }
                }
            }

            // Apply OR conditions if any (for quick search across multiple fields)
            if (!empty($orConditions)) {
                $query->where(function($q) use ($orConditions) {
                    foreach ($orConditions as $condition) {
                        if (is_callable($condition)) {
                            $q->orWhere($condition);
                        } else {
                            $q->orWhere(...$condition);
                        }
                    }
                });
            }
        }

        return $next($query);
    }
}