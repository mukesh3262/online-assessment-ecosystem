import Table from '@/Components/Admin/CustomTable/Table';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { getFilters, handleDataUpdate } from '@/helpers/crudHelper';
import { errorAlert } from '@/helpers/sweet-alert';
import { calcDuration, processDate } from '@/utils/admin/dateUtils';
import { useForm } from '@inertiajs/react';
import debounce from 'lodash/debounce';

import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import { useState } from 'react';

export default function Exam({ auth, exams, pagination, filterOptions }) {
    const [isExamExporting, setIsExamExporting] = useState(false);

    const { data, setData, post, transform } = useForm({
        sort: {},
        filters: [],
        columnFilter: true,
        currentPage: 1,
        totalRecord: 0,
        offset: 10,
        page: 1,
    });

    const handleSortChange = debounce((column) => {
        let currentSorting = Object.values(data.sort);

        let sortBy = currentSorting[0] === 'desc' ? 'asc' : 'desc';

        handleDataUpdate('sort', { [column]: sortBy }, setData, transform);

        post(route('admin.reports.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handleFilterChange = debounce((value, index) => {
        const column = cols[index].field;

        const filters = getFilters(data.filters, column, value);

        handleDataUpdate('exam_filters', filters, setData, transform);

        post(route('admin.reports.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handlePageChange = (page) => {
        handleDataUpdate('page', page, setData, transform);

        post(route('admin.reports.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const cols = [
        { field: 'sr_no', title: 'Sr.no', sort: false, filter: false },
        {
            field: 'code',
            title: 'ID',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'name',
            title: 'Exam Name',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'start_date',
            title: 'Scheduled Date & Time',
            sort: false,
            filter: true,
            type: 'daterange',
        },
        {
            field: 'duration',
            title: 'Duration',
            sort: false,
            filter: false,
            type: 'string',
        },
        {
            field: 'type',
            title: 'Type',
            sort: false,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: filterOptions?.examTypes,
        },
        {
            field: 'exam_status',
            title: 'Exam Status',
            sort: false,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: filterOptions?.examStatuses,
        },
        {
            field: 'verification_status',
            title: 'Verification Status',
            sort: false,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: filterOptions?.verificationStatuses,
        },
        {
            field: 'total_students',
            title: 'No. of Participants',
            sort: false,
            filter: false,
            type: 'string',
        },
        {
            field: 'total_score',
            title: 'Average Score',
            sort: false,
            filter: false,
            type: 'string',
        },
    ];

    const handleExamExport = async (e) => {
        e.preventDefault();
        setIsExamExporting(true);
        try {
            const url = route('admin.reports.exams.export');
            // Use axios to make the request
            const response = await axios({
                url,
                method: 'POST',
                responseType: 'blob', // Important for file downloads
                data: { filters: data?.filters },
            }).catch((error) => {
                throw (
                    error?.response?.data?.error ||
                    'Failed to export file. Please try again.'
                );
            });

            // Create a blob link to download
            const blob = new Blob([response.data], {
                type: response.headers['content-type'],
            });
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');

            // Set the file name based on content-disposition if available
            const contentDisposition = response.headers['content-disposition'];
            const downloadName = contentDisposition
                ? contentDisposition.split('filename=')[1].replace(/"/g, '')
                : `exams.csv`;

            link.href = downloadUrl;
            link.download = downloadName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            errorAlert(error || 'Failed to export file. Please try again.');
        } finally {
            setIsExamExporting(false);
        }
    };

    return (
        <div className="pt-5">
            <div className="panel space-y-8">
                <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                        Exams List
                    </h5>

                    <div className="flex items-center gap-2">
                        <CheckAbility
                            auth={auth}
                            permission={Permission.QUESTION_VIEW}
                        >
                            <PrimaryButton
                                onClick={handleExamExport}
                                className="btn btn-primary"
                                disabled={isExamExporting}
                            >
                                Exam Export
                            </PrimaryButton>
                        </CheckAbility>
                    </div>
                </div>
                <div>
                    {/* Exams Content */}
                    <div className="panel">
                        <Table
                            data={exams?.data}
                            filters={data}
                            headerData={cols}
                            currentPage={data.currentPage}
                            totalRecord={data.totalRecord}
                            currentSort={data.sort}
                            offset={data.offset}
                            columnFilter={data.columnFilter}
                            handleSortChange={handleSortChange}
                            handlePageChange={handlePageChange}
                            handleFilterChange={handleFilterChange}
                            pagination={pagination}
                        >
                            <Table.Cell field="duration">
                                {({ value }) => calcDuration(value)}
                            </Table.Cell>

                            <Table.Cell field="start_date">
                                {({ value }) => processDate(value)}
                            </Table.Cell>

                            <Table.Cell field="type">
                                {({ value }) => value.label}
                            </Table.Cell>

                            <Table.Cell field="exam_status">
                                {({ value }) => {
                                    const classes = {
                                        active: 'bg-gray-100 text-gray-600',
                                        scheduled: 'bg-gray-100 text-gray-600',
                                        completed: 'bg-gray-100 text-gray-600',
                                    };
                                    return (
                                        <span
                                            className={`rounded-full px-2 py-1 font-medium ${classes[value.value.toLowerCase()] || 'bg-gray-100 text-gray-600'}`}
                                        >
                                            {value.label}
                                        </span>
                                    );
                                }}
                            </Table.Cell>

                            <Table.Cell field="verification_status">
                                {({ value }) => {
                                    const classes = {
                                        pending: 'bg-amber-100 text-amber-600',
                                        approved: 'bg-green-100 text-green-600',
                                        rejected: 'bg-red-100 text-red-600',
                                    };
                                    return (
                                        <span
                                            className={`rounded-full px-2 py-1 font-medium ${classes[value.value.toLowerCase()] || 'bg-gray-100 text-gray-600'}`}
                                        >
                                            {value.label}
                                        </span>
                                    );
                                }}
                            </Table.Cell>
                        </Table>
                    </div>
                </div>
            </div>
        </div>
    );
}
