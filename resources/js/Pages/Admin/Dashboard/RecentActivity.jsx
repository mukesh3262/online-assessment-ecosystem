import Table from '@/Components/Admin/CustomTable/Table';
import { getFilters } from '@/helpers/crudHelper';
import { Link } from '@inertiajs/react';
import debounce from 'lodash.debounce';
import { useCallback, useMemo, useState } from 'react';
import { useActivities } from './useActivities';

export default function RecentActivity() {
    const [recentActivity, setRecentActivity] = useState({
        sort: { id: 'asc' },
        filters: [],
        columnFilter: true,
        offset: 10,
        page: 1,
    });

    // fetch activity list hook
    const {
        isLoading: isLoadingActivities,
        listActivities: {
            activities,
            pagination: activityPagination,
            filterOptions: activityFilterOptions,
        },
    } = useActivities(recentActivity);

    const activityCols = useMemo(() => [
        {
            field: 'created_at',
            title: 'Date & Time',
            sort: false,
            filter: true,
            type: 'daterange',
        },
        {
            field: 'description',
            title: 'Action',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'subject_id',
            title: 'Target ID',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'performed_by',
            title: 'Performed By',
            sort: false,
            filter: true,
            type: 'string',
        },
    ]);

    const debouncedFilterChange = useMemo(
        () =>
            debounce((value, index) => {
                const column = activityCols[index].field;
                const filters = getFilters(
                    recentActivity.filters,
                    column,
                    value,
                );
                setRecentActivity((prev) => ({ ...prev, filters }));
            }, 300),
        [activityCols, recentActivity.filters], // Only re-create debounce when these dependencies change
    );

    const handleStudentFilterChange = useCallback(
        (value, index) => {
            debouncedFilterChange(value, index);
        },
        [debouncedFilterChange], // Only depends on the debounced function
    );

    const handleActivityPageChange = (page) => {
        setRecentActivity((prevFilters) => ({
            ...prevFilters,
            page: page,
        }));
    };

    return (
        <div className="pt-5">
            <div className="mb-5 flex items-center justify-between">
                <h5 className="text-lg font-semibold dark:text-white-light">
                    Recent Activities
                </h5>
            </div>

            <Table
                data={activities}
                filters={recentActivity}
                headerData={activityCols}
                currentSort={recentActivity?.sort}
                offset={recentActivity?.offset}
                columnFilter={recentActivity?.columnFilter}
                handlePageChange={handleActivityPageChange}
                handleFilterChange={handleStudentFilterChange}
                pagination={activityPagination}
                isLoading={isLoadingActivities}
            >
                <Table.Cell field="subject_id">
                    {({ value, row }) => {
                        if (row.event === 'deleted' || row.route === null || !value) {
                            return (
                                <span className="text-red-500">{value || 'N/A'}</span>
                            );
                        }

                        return (
                            <Link
                                href={route(row.route, value)}
                                className="text-blue-500 hover:underline"
                            >
                                {value}
                            </Link>
                        );
                    }}
                </Table.Cell>
            </Table>
        </div>
    );
}
