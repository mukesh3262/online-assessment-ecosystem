import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useMemo } from 'react';

export function useHistories(exam, filters) {
    const queryClient = useQueryClient();

    // Memoize query key to prevent unnecessary refetches
    const queryKey = useMemo(() => ['exams', 'histories', filters], [filters]);

    // Fetch current page data
    const {
        isLoading,
        data: listHistories = {
            histories: [],
            pagination: {},
            filterOptions: {},
        },
        error,
    } = useQuery({
        queryKey,
        queryFn: () => getHistories(exam, filters),
    });

    const pageCount = listHistories?.pagination?.last_page ?? 1;

    // Prefetch next/previous pages when applicable
    useEffect(() => {
        if (filters.page < pageCount) {
            queryClient.prefetchQuery({
                queryKey: [
                    'exams',
                    'histories',
                    { ...filters, page: filters.page + 1 },
                ],
                queryFn: () =>
                    getHistories({ exam, ...filters, page: filters.page + 1 }),
            });
        }
        if (filters.page > 1) {
            queryClient.prefetchQuery({
                queryKey: [
                    'exams',
                    'histories',
                    { ...filters, page: filters.page - 1 },
                ],
                queryFn: () =>
                    getHistories({ exam, ...filters, page: filters.page - 1 }),
            });
        }
    }, [filters, pageCount, queryClient]);

    return useMemo(
        () => ({ isLoading, listHistories, error }),
        [isLoading, listHistories, error],
    );
}

// fetch histories list from server
async function getHistories(exam, filters) {
    const examId = exam?.id;

    if (!examId) {
        throw new Error('Exam ID is required');
    }

    try {
        const response = await axios.post(
            route('admin.exams.histories.list', { exam: examId }),
            {
                ...filters,
            },
        );

        return response.data;
    } catch (err) {
        throw new Error(
            err.response?.data?.message || 'Failed to fetch histories',
        );
    }
}
