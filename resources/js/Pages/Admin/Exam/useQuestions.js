import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useMemo } from 'react';

export function useQuestions(filters) {
    const queryClient = useQueryClient();

    // Memoize query key to prevent unnecessary refetches
    const queryKey = useMemo(() => ['exams', 'questions', filters], [filters]);

    // Fetch current page data
    const {
        isLoading,
        data: listQuestions = {
            questions: [],
            pagination: {},
            filterOptions: {},
        },
        error,
    } = useQuery({
        queryKey,
        queryFn: () => getQuestions(filters),
    });

    const pageCount = listQuestions?.pagination?.last_page ?? 1;

    // Prefetch next/previous pages when applicable
    useEffect(() => {
        if (filters.page < pageCount) {
            queryClient.prefetchQuery({
                queryKey: [
                    'exams',
                    'questions',
                    { ...filters, page: filters.page + 1 },
                ],
                queryFn: () =>
                    getQuestions({ ...filters, page: filters.page + 1 }),
            });
        }
        if (filters.page > 1) {
            queryClient.prefetchQuery({
                queryKey: [
                    'exams',
                    'questions',
                    { ...filters, page: filters.page - 1 },
                ],
                queryFn: () =>
                    getQuestions({ ...filters, page: filters.page - 1 }),
            });
        }
    }, [filters, pageCount, queryClient]);

    return useMemo(
        () => ({ isLoading, listQuestions, error }),
        [isLoading, listQuestions, error],
    );
}

// fetch questions list from server
async function getQuestions(filters) {
    try {
        const response = await axios.post(route('admin.exams.questions.list'), {
            ...filters,
        });
        return response.data;
    } catch (err) {
        throw new Error(
            err.response?.data?.message || 'Failed to fetch questions',
        );
    }
}
