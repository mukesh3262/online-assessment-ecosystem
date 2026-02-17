import Table from '@/Components/Admin/CustomTable/Table';
import Checkbox from '@/Components/Admin/Form/Checkbox';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import { getFilters } from '@/helpers/crudHelper';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import debounce from 'lodash.debounce';
import { useCallback, useMemo, useState } from 'react';
import { useStudents } from '../useStudents';

export default function AddStudentsTable({
    selectedStudents,
    onStudentSelect,
    onSelectAllStudents,
}) {
    // state for students
    const [studentFilters, setStudentFilters] = useState({
        sort: { id: 'desc' },
        filters: [],
        columnFilter: true,
        offset: 10,
        page: 1,
    });

    // fetch students list hook
    const {
        isLoading: isLoadingStudents,
        listStudents: {
            students,
            pagination: studentPagination,
            filterOptions: studentFilterOptions,
        },
    } = useStudents(studentFilters);

    const sortedStudents = useMemo(() => {
        // Prioritize selected students for display
        const selectedFirst = students.filter((student) =>
            selectedStudents.includes(student.id),
        );
        const nonSelected = students.filter(
            (student) => !selectedStudents.includes(student.id),
        );
        return [...selectedFirst, ...nonSelected];
    }, [students, selectedStudents]);

    const studentCols = useMemo(
        () => [
            {
                field: 'id',
                title: '#',
                sort: false,
                filter: false,
                type: 'checkbox',
                width: '50px',
            },
            {
                field: 'full_name',
                title: 'Name',
                sort: true,
                filter: true,
                type: 'string',
            },
            {
                field: 'email',
                title: 'Email',
                sort: true,
                filter: true,
                type: 'string',
            },
            {
                field: 'mobile',
                title: 'Mobile',
                sort: false,
                filter: true,
                type: 'string',
            },
            {
                field: 'school_name',
                title: 'School',
                sort: true,
                filter: true,
                type: 'string',
            },
            {
                field: 'assessment_class',
                title: 'Class',
                sort: false,
                filter: true,
                type: 'select',
                value: '',
                filterOptions: studentFilterOptions?.assessmentTypes,
            },
            {
                field: 'created_at',
                title: 'Joined',
                sort: true,
                filter: false,
                type: 'date',
            },
            {
                field: 'exam_count',
                title: 'Exams',
                sort: true,
                filter: false,
                type: 'number',
            },
            {
                field: 'is_active',
                title: 'Status',
                sort: false,
                filter: true,
                type: 'select',
                filterOptions: [
                    { value: '', label: 'All' },
                    { value: 'true', label: 'Active' },
                    { value: 'false', label: 'Inactive' },
                ],
            },
        ],
        [studentFilterOptions?.assessmentTypes],
    );

    const debouncedFilterChange = useMemo(
        () =>
            debounce((value, index) => {
                const column = studentCols[index].field;
                const filters = getFilters(
                    studentFilters.filters,
                    column,
                    value,
                );
                setStudentFilters((prev) => ({ ...prev, filters }));
                console.log('Filter updated');
            }, 300),
        [studentCols, studentFilters.filters], // Only re-create debounce when these dependencies change
    );

    const handleStudentFilterChange = useCallback(
        (value, index) => {
            debouncedFilterChange(value, index);
        },
        [debouncedFilterChange], // Only depends on the debounced function
    );

    const handleStudentPageChange = (page) => {
        setStudentFilters((prevFilters) => ({
            ...prevFilters,
            page: page,
        }));
    };

    // Reset all filters
    const handleResetFilters = () => {
        setStudentFilters({
            sort: { id: 'desc' },
            filters: [],
            columnFilter: true,
            offset: 10,
            page: 1,
        });
    };

    return (
        <div className="mb-3">
            <div className="mb-4">
                <div className="d-flex justify-content-between align-items-center">
                    <InputLabel htmlFor="student_group" value="Add Students to Exam" className="mb-0" />
                    <div className="d-flex align-items-center gap-3">
                        <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary"
                            onClick={handleResetFilters}
                            title="Reset all filters"
                        >
                            <FontAwesomeIcon icon="fa-solid fa-redo" className="me-1" />
                            Reset Filters
                        </button>
                        <div>
                            <small className="text-muted">
                                {selectedStudents.length > 0 && (
                                    <span className="badge badge-primary me-2">
                                        {selectedStudents.length} selected
                                    </span>
                                )}
                                <span className="badge badge-secondary">
                                    Total: {studentPagination?.total || 0} students
                                </span>
                            </small>
                        </div>
                    </div>
                </div>
            </div>

            <Table
                data={students}
                filters={studentFilters}
                headerData={studentCols}
                currentSort={studentFilters?.sort}
                offset={studentFilters?.offset}
                columnFilter={studentFilters?.columnFilter}
                handlePageChange={handleStudentPageChange}
                handleFilterChange={handleStudentFilterChange}
                handleSelectAll={(isChecked) => {
                    onSelectAllStudents(
                        students.map((item) => item.id),
                        isChecked,
                    );
                }}
                isCheckedAll={students.every((q) =>
                    selectedStudents.includes(q.id),
                )}
                pagination={studentPagination}
                isLoading={isLoadingStudents}
            >
                <Table.Cell field="id">
                    {({ value }) => (
                        <Checkbox
                            name="exam_students"
                            checked={selectedStudents.includes(value)}
                            value={value}
                            className="form-checkbox"
                            onChange={(e) =>
                                onStudentSelect(
                                    e.target.value,
                                    e.target.checked,
                                )
                            }
                        />
                    )}
                </Table.Cell>

                <Table.Cell field="type">
                    {({ value }) => value?.label || '-'}
                </Table.Cell>

                <Table.Cell field="mobile">
                    {({ value, record }) => {
                        if (!record || !value) return '-';
                        return `${record.isd_code || '+91'} ${value}`;
                    }}
                </Table.Cell>

                <Table.Cell field="created_at">
                    {({ value }) => {
                        if (!value) return '-';
                        const date = new Date(value);
                        return date.toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                        });
                    }}
                </Table.Cell>

                <Table.Cell field="exam_count">
                    {({ value }) =>
                        <span className="badge badge-info">{value || 0}</span>
                    }
                </Table.Cell>

                <Table.Cell field="is_active">
                    {({ value }) => {
                        if (!value) return <span className="badge badge-secondary">-</span>;
                        return (
                            <span className={`badge ${value.isActive ? 'badge-success' : 'badge-danger'}`}>
                                {value.isActive ? 'Active' : 'Inactive'}
                            </span>
                        );
                    }}
                </Table.Cell>
            </Table>
        </div>
    );
}
