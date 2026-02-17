import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useMemo } from 'react';

// Custom hook to fetch and manage dashboard activity data
export function useActivities(filters) {
    const queryClient = useQueryClient();

    // Create a stable query key based on filters to avoid unnecessary refetches
    const queryKey = useMemo(
        () => ['dashboard', 'activities', filters],
        [filters],
    );

    // Main query to fetch activities
    const {
        isLoading,
        data = {
            activities: [],
            pagination: {},
            filterOptions: {},
        },
        error,
    } = useQuery({
        queryKey,
        queryFn: () => fetchActivities(filters),
    });

    const pageCount = data?.pagination?.last_page ?? 1;

    // Prefetch next and previous pages for smoother pagination experience
    useEffect(() => {
        if (filters.page < pageCount) {
            const nextFilters = { ...filters, page: filters.page + 1 };
            queryClient.prefetchQuery({
                queryKey: ['dashboard', 'activities', nextFilters],
                queryFn: () => fetchActivities(nextFilters),
            });
        }

        if (filters.page > 1) {
            const prevFilters = { ...filters, page: filters.page - 1 };
            queryClient.prefetchQuery({
                queryKey: ['dashboard', 'activities', prevFilters],
                queryFn: () => fetchActivities(prevFilters),
            });
        }
    }, [filters, pageCount, queryClient]);

    // Return the query result wrapped in useMemo to avoid unnecessary recalculations
    return useMemo(
        () => ({
            isLoading,
            listActivities: data,
            error,
        }),
        [isLoading, data, error],
    );
}

// Helper function to fetch activity data from server
async function fetchActivities(filters) {
    try {
        const response = await axios.post(route('admin.dashboard.activities'), {
            ...filters,
        });
        return response.data;
    } catch (err) {
        throw new Error(
            err.response?.data?.message || 'Failed to fetch activities',
        );
    }
}
