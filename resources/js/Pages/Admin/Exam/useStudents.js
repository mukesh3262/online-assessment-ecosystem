import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useMemo } from 'react';

export function useStudents(filters) {
    const queryClient = useQueryClient();

    // Memoize query key to prevent unnecessary refetches
    const queryKey = useMemo(() => ['exams', 'students', filters], [filters]);

    // Fetch current page data
    const {
        isLoading,
        data: listStudents = {
            students: [],
            pagination: {},
            filterOptions: {},
        },
        error,
    } = useQuery({
        queryKey,
        queryFn: () => getStudents(filters),
    });

    const pageCount = listStudents?.pagination?.last_page ?? 1;

    // Prefetch next/previous pages when applicable
    useEffect(() => {
        if (filters.page < pageCount) {
            queryClient.prefetchQuery({
                queryKey: [
                    'exams',
                    'students',
                    { ...filters, page: filters.page + 1 },
                ],
                queryFn: () =>
                    getStudents({ ...filters, page: filters.page + 1 }),
            });
        }
        if (filters.page > 1) {
            queryClient.prefetchQuery({
                queryKey: [
                    'exams',
                    'students',
                    { ...filters, page: filters.page - 1 },
                ],
                queryFn: () =>
                    getStudents({ ...filters, page: filters.page - 1 }),
            });
        }
    }, [filters, pageCount, queryClient]);

    return useMemo(
        () => ({ isLoading, listStudents, error }),
        [isLoading, listStudents, error],
    );
}

// Fetch students list from the server
async function getStudents(filters) {
    try {
        const response = await axios.post(route('admin.exams.students.list'), {
            ...filters,
        });
        return response.data;
    } catch (err) {
        throw new Error(
            err.response?.data?.message || 'Failed to fetch students',
        );
    }
}
