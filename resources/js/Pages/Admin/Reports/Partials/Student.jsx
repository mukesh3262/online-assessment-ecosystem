import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import Table from '@/Components/Admin/CustomTable/Table';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { getFilters, handleDataUpdate } from '@/helpers/crudHelper';
import { errorAlert } from '@/helpers/sweet-alert';
import { useForm } from '@inertiajs/react';
import debounce from 'lodash/debounce';
import { useState } from 'react';

export default function Student({ auth, students, pagination }) {
    const [isStudentExporting, setIsStudentExporting] = useState(false);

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

        handleDataUpdate('student_filters', filters, setData, transform);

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
        { field: 'sr_no', title: 'Sr. No', sort: false, filter: false },
        {
            field: 'user_id.full_name',
            title: 'Student Name',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'user_id.assessment_class',
            title: 'Grade/Class',
            sort: false,
            filter: false,
            type: 'string',
        },
        {
            field: 'exam_id.name',
            title: 'Exam Name',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'total_score',
            title: 'Total Score',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'percentage',
            title: 'Percentage',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'rank',
            title: 'Rank',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'time_taken',
            title: 'Time Taken',
            sort: false,
            filter: false,
            type: 'string',
        },
        {
            field: 'result',
            title: 'Result',
            sort: false,
            filter: false,
            type: 'string',
        },
    ];

    const handleStudentExport = async (e) => {
        e.preventDefault();
        setIsStudentExporting(true);
        try {
            const url = route('admin.reports.students.export');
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
                : `students.csv`;

            link.href = downloadUrl;
            link.download = downloadName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            errorAlert(error || 'Failed to export file. Please try again.');
        } finally {
            setIsStudentExporting(false);
        }
    };

    return (
        <div className="pt-5">
            <div className="panel space-y-8">
                <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                        Students List
                    </h5>

                    <div className="flex items-center gap-2">
                        <CheckAbility
                            auth={auth}
                            permission={Permission.QUESTION_VIEW}
                        >
                            <PrimaryButton
                                onClick={handleStudentExport}
                                className="btn btn-primary"
                                disabled={isStudentExporting}
                            >
                                Student Export
                            </PrimaryButton>
                        </CheckAbility>
                    </div>
                </div>
                <div>
                    {/* Students Content */}
                    <div className="panel">
                        <Table
                            data={students.data}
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
                            <Table.Cell field="time_taken">
                                {({ value }) =>
                                    `${Math.floor(value / 60)}m ${value % 60}s`
                                }
                            </Table.Cell>

                            <Table.Cell field="percentage">
                                {({ value }) => value + '%'}
                            </Table.Cell>

                            <Table.Cell field="total_score">
                                {({ value, row }) =>
                                    Math.round(row.score) +
                                    '/' +
                                    Math.round(value)
                                }
                            </Table.Cell>

                            <Table.Cell field="rank">
                                {({ value, row }) =>
                                    value + '/' + row.total_ranks
                                }
                            </Table.Cell>

                            <Table.Cell field="result">
                                {({ value, row }) =>
                                    Math.round(row.score) <=
                                    Math.round(row.exam_id?.passing_marks)
                                        ? 'Fail'
                                        : 'Pass'
                                }
                            </Table.Cell>
                        </Table>
                    </div>
                </div>
            </div>
        </div>
    );
}
