import Breadcrumb from '@/Components/Admin/Breadcrumb';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import Action from '@/Components/Admin/CustomTable/Partials/Action';
import Table from '@/Components/Admin/CustomTable/Table';
import Checkbox from '@/Components/Admin/Form/Checkbox';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import Modal from '@/Components/Admin/Modals/Modal';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { getFilters, handleDataUpdate } from '@/helpers/crudHelper';
import { errorAlert, successAlert, sweetAlert } from '@/helpers/sweet-alert';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { calcDuration, processDate } from '@/utils/admin/dateUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, Link, router, useForm } from '@inertiajs/react';
import debounce from 'lodash/debounce';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Select from 'react-select';

export default function ExamList({
    auth,
    exams,
    pagination,
    filterOptions,
    selectedExamStatus = filterOptions?.examVerificationStatuses?.[0],
    success,
    error,
    uuid,
}) {
    const { theme } = useSelector((state) => state.themeConfig);

    const [selectedExams, setSelectedExams] = useState([]);
    const [showRejectionModal, setShowRejectionModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});
    const [selectedStatus, setSelectedStatus] = useState(
        selectedExamStatus ?? null,
    );

    const {
        data,
        setData,
        post,
        transform,
        delete: destroy,
        clearErrors,
        reset,
    } = useForm({
        sort: { id: 'desc' },
        filters: [],
        columnFilter: true,
        currentPage: 1,
        totalRecord: 0,
        offset: 10,
        page: 1,
        rejection_reason: rejectionReason ?? null,
    });

    const handleSortChange = debounce((column) => {
        let currentSorting = Object.values(data.sort);

        let sortBy = currentSorting[0] === 'desc' ? 'asc' : 'desc';

        handleDataUpdate('sort', { [column]: sortBy }, setData, transform);

        post(route('admin.exams.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handleFilterChange = debounce((value, index) => {
        const column = cols[index].field;

        const filters = getFilters(data.filters, column, value);

        handleDataUpdate('filters', filters, setData, transform);

        post(route('admin.exams.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handlePageChange = (page) => {
        handleDataUpdate('page', page, setData, transform);

        post(route('admin.exams.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const cols = [
        {
            field: 'id',
            title: '#',
            sort: false,
            filter: true,
            type: 'checkbox',
        },
        { field: 'sr_no', title: 'Sr No', sort: false, filter: false },
        {
            field: 'code',
            title: 'Exam Code',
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
            field: 'start_date',
            title: 'Scheduled Date & Time',
            sort: false,
            filter: true,
            type: 'daterange',
        },
        ...(auth?.permissions?.includes(Permission.EXAM_EDIT) ||
        auth?.permissions?.includes(Permission.EXAM_VIEW) ||
        auth?.permissions?.includes(Permission.EXAM_DELETE)
            ? [
                  {
                      field: 'action',
                      title: 'Action',
                      sort: false,
                      filter: false,
                      headerClass: 'justify-center',
                  },
              ]
            : []),
    ];

    const handleDelete = async (id) => {
        sweetAlert(
            true,
            {
                title: 'Are you sure you want to delete this exam?',
                confirmButtonText: 'Yes, Delete',
                cancelButtonText: 'No, Keep',
                preConfirm: async () => {
                    destroy(route('admin.exams.destroy', id));
                },
            },
            theme,
        );
    };

    const handleCheckboxChange = (id) => {
        setSelectedExams((prevSelected) => {
            if (prevSelected.includes(id)) {
                return prevSelected.filter((item) => item !== id);
            } else {
                return [...prevSelected, id];
            }
        });
    };

    const handleSelectAll = () => {
        const allValues = exams?.data
            .filter((row) => row.verification_status?.value !== 'rejected')
            .map((row) => row.id);

        const allSelected = allValues.every((value) =>
            selectedExams.includes(value),
        );

        if (allSelected) {
            setSelectedExams([]);
        } else {
            setSelectedExams(allValues);
        }
    };

    const closeModal = () => {
        setShowRejectionModal(false);

        clearErrors();
        reset();
        setSelectedExams([]);
        setSelectedStatus(filterOptions?.examVerificationStatuses?.[0]);
        console.log('close modal');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!data?.rejection_reason) {
            setErrors({ rejection_reason: 'Rejection reason is required.' });
            return;
        }
        await submitExamChangeStatus('rejected', data?.rejection_reason);
        setShowRejectionModal(false); // Close modal on success
    };

    const handleExamChangeStatus = async (status) => {
        if (selectedExams?.length === 0) {
            errorAlert('Please select at least one exam.', true);
            return;
        }
        setSelectedStatus(status);
        if (status?.value === 'rejected') {
            setShowRejectionModal(true); // Show modal for rejection reason
            return;
        }
        await submitExamChangeStatus(status?.value);
    };

    const submitExamChangeStatus = async (status, rejectionReason = null) => {
        setProcessing(true);
        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                .getAttribute('content');
            const response = await fetch(
                route('admin.exams.changeAllExamsStatus'),
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    body: JSON.stringify({
                        exam_ids: selectedExams,
                        verification_status: status,
                        rejection_reason: rejectionReason,
                    }),
                },
            );
            const result = await response.json();
            if (result.success) {
                successAlert(result.success, true);
                setSelectedExams([]);
                setSelectedStatus(filterOptions?.examVerificationStatuses?.[0]);
                router.reload({ only: ['exams'] });
            }
        } catch (error) {
            errorAlert(error?.message || 'Failed to update exam status.', true);
        } finally {
            setProcessing(false);
        }
    };

    const handleDeleteAllExams = async (status) => {
        try {
            if (selectedExams?.length === 0) {
                errorAlert('Please select at least one exam.', true);
                return;
            }

            sweetAlert(
                true,
                {
                    title: 'Are you sure you want to delete all exams?',
                    confirmButtonText: 'Yes, Delete All',
                    cancelButtonText: 'No, Keep',
                    preConfirm: async () => {
                        const csrfToken = document
                            .querySelector('meta[name="csrf-token"]')
                            .getAttribute('content');
                        const response = await fetch(
                            route('admin.exams.deleteAllExams'),
                            {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    Accept: 'application/json',
                                    'X-CSRF-TOKEN': csrfToken,
                                },
                                body: JSON.stringify({
                                    exam_ids: selectedExams,
                                }),
                            },
                        );
                        const result = await response.json();
                        if (result.success) {
                            successAlert(result.success, true);
                            setSelectedExams([]);
                            router.reload({ only: ['exams'] });
                        }
                    },
                },
                theme,
            );
        } catch (error) {
            errorAlert(
                error?.message || 'An error occurred while delete exams.',
                true,
            );
        }
    };

    useEffect(() => {
        // console.log('selectedStatus', selectedStatus);
    }, [selectedStatus]);

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Exams List" />

            <Breadcrumb
                breadcrumbs={[{ to: '#', label: 'Exams' }, { label: 'List' }]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Exams List
                        </h5>

                        <div className="flex items-center gap-2">
                            <CheckAbility
                                auth={auth}
                                permission={Permission.EXAM_ADD}
                            >
                                <Link
                                    href={route('admin.exams.create')}
                                    className="btn btn-primary"
                                >
                                    <FontAwesomeIcon
                                        icon="fas fa-plus"
                                        className="mr-2 text-lg text-white"
                                    />
                                    Add New
                                </Link>
                            </CheckAbility>
                            <CheckAbility
                                auth={auth}
                                permission={Permission.EXAM_EDIT}
                            >
                                <div className="flex gap-2">
                                    <button
                                        onClick={() =>
                                            handleExamChangeStatus({
                                                value: 'approved',
                                                label: 'Approved',
                                            })
                                        }
                                        className="btn btn-success px-3 py-2 text-sm"
                                        disabled={
                                            selectedExams?.length === 0 ||
                                            processing
                                        }
                                        title="Approve selected exams"
                                    >
                                        <FontAwesomeIcon
                                            icon="fas fa-check"
                                            className="mr-1"
                                        />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() =>
                                            handleExamChangeStatus({
                                                value: 'rejected',
                                                label: 'Rejected',
                                            })
                                        }
                                        className="btn btn-warning px-3 py-2 text-sm"
                                        disabled={
                                            selectedExams?.length === 0 ||
                                            processing
                                        }
                                        title="Reject selected exams"
                                    >
                                        <FontAwesomeIcon
                                            icon="fas fa-times"
                                            className="mr-1"
                                        />
                                        Reject
                                    </button>
                                    <button
                                        onClick={() =>
                                            handleExamChangeStatus({
                                                value: 'pending',
                                                label: 'Pending',
                                            })
                                        }
                                        className="btn btn-secondary px-3 py-2 text-sm"
                                        disabled={
                                            selectedExams?.length === 0 ||
                                            processing
                                        }
                                        title="Mark selected exams as pending"
                                    >
                                        <FontAwesomeIcon
                                            icon="fas fa-clock"
                                            className="mr-1"
                                        />
                                        Pending
                                    </button>
                                </div>
                            </CheckAbility>
                            <CheckAbility
                                auth={auth}
                                permission={Permission.EXAM_EDIT}
                            >
                                <button
                                    onClick={handleDeleteAllExams}
                                    className="btn btn-danger"
                                    disabled={selectedExams?.length === 0}
                                >
                                    <FontAwesomeIcon
                                        icon="fas fa-trash-alt"
                                        className="mr-2 text-lg text-white"
                                    />
                                    Delete All
                                </button>
                            </CheckAbility>
                        </div>
                    </div>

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
                        handleSelectAll={handleSelectAll}
                        isCheckedAll={
                            selectedExams?.length === exams?.data?.length
                        }
                        pagination={pagination}
                    >
                        <Table.Cell field="id">
                            {({ value, row }) => {
                                const isResolved =
                                    row.verification_status?.value ==
                                    'rejected';
                                return (
                                    <Checkbox
                                        checked={selectedExams.includes(value)}
                                        onChange={() =>
                                            handleCheckboxChange(value)
                                        }
                                        disabled={isResolved}
                                    />
                                );
                            }}
                        </Table.Cell>
                        <Table.Cell field="name">
                            {({ value, row }) => (
                                <div className="py-1">
                                    <div className="font-semibold text-gray-900 text-sm mb-1">{value}</div>
                                    <div className="flex flex-wrap items-center gap-3 text-xs">
                                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-md">
                                            <FontAwesomeIcon icon="fas fa-users" className="text-xs" />
                                            <span className="font-medium">{row.attendees?.length || 0}</span>
                                            <span className="text-blue-600">students</span>
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-50 text-purple-700 rounded-md">
                                            <FontAwesomeIcon icon="fas fa-question-circle" className="text-xs" />
                                            <span className="font-medium">{row.questions?.length || 0}</span>
                                            <span className="text-purple-600">questions</span>
                                        </span>
                                    </div>
                                </div>
                            )}
                        </Table.Cell>

                        <Table.Cell field="duration">
                            {({ value, row }) => {
                                let totalMinutes = 0;

                                // First try to use stored duration (in seconds)
                                if (value && value > 0) {
                                    totalMinutes = Math.round(value / 60);
                                } else if (row.start_date && row.end_date) {
                                    // Fallback: calculate from start/end dates for existing data
                                    const start = new Date(row.start_date);
                                    const end = new Date(row.end_date);
                                    totalMinutes = Math.round((end - start) / (1000 * 60));
                                }

                                if (totalMinutes > 0) {
                                    const hours = Math.floor(totalMinutes / 60);
                                    const minutes = totalMinutes % 60;

                                    // Format as "2h 30m" or "0h 20m"
                                    return (
                                        <span className="text-sm font-medium text-gray-700">
                                            {hours}h {minutes}m
                                        </span>
                                    );
                                }
                                return <span className="text-gray-400">N/A</span>;
                            }}
                        </Table.Cell>

                        <Table.Cell field="start_date">
                            {({ value, row }) => (
                                <div className="py-1">
                                    <div className="font-medium text-gray-900 text-sm mb-1">{processDate(value)}</div>
                                    <div className="text-xs">
                                        {row.exam_status?.value === 'scheduled' && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-md">
                                                <FontAwesomeIcon icon="fas fa-calendar-plus" className="text-xs" />
                                                <span className="font-medium">Upcoming</span>
                                            </span>
                                        )}
                                        {row.exam_status?.value === 'active' && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 rounded-md">
                                                <FontAwesomeIcon icon="fas fa-broadcast-tower" className="text-xs" />
                                                <span className="font-medium">Live Now</span>
                                            </span>
                                        )}
                                        {row.exam_status?.value === 'completed' && (
                                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-50 text-gray-600 rounded-md">
                                                <FontAwesomeIcon icon="fas fa-flag-checkered" className="text-xs" />
                                                <span className="font-medium">Finished</span>
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </Table.Cell>


                        <Table.Cell field="type">
                            {({ value }) => value?.label || 'N/A'}
                        </Table.Cell>

                        <Table.Cell field="exam_status">
                            {({ value }) => {
                                const classes = {
                                    active: 'bg-green-100 text-green-700 border border-green-200',      // Ongoing - Green
                                    scheduled: 'bg-blue-100 text-blue-700 border border-blue-200',     // Upcoming - Blue
                                    completed: 'bg-gray-100 text-gray-600 border border-gray-200',     // Finished - Gray
                                };
                                const statusIcons = {
                                    active: 'fas fa-play-circle',       // Playing icon for ongoing
                                    scheduled: 'fas fa-clock',          // Clock for scheduled
                                    completed: 'fas fa-check-circle',   // Check for completed
                                };

                                return (
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-medium ${classes[value.value.toLowerCase()] || 'bg-gray-100 text-gray-600'}`}
                                    >
                                        <FontAwesomeIcon
                                            icon={statusIcons[value.value.toLowerCase()] || 'fas fa-question-circle'}
                                            className="text-xs"
                                        />
                                        {value?.label || 'N/A'}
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
                                        {value?.label || 'N/A'}
                                    </span>
                                );
                            }}
                        </Table.Cell>
                        <Table.Cell field="action">
                            {({ value, row }) => (
                                <Action
                                    auth={auth}
                                    show={{
                                        href: route(
                                            'admin.exams.show',
                                            value.id,
                                        ),
                                        permission: Permission.EXAM_VIEW,
                                    }}
                                    edit={{
                                        href: route(
                                            'admin.exams.edit',
                                            value.id,
                                        ),
                                        permission: Permission.EXAM_EDIT,
                                    }}
                                    duplicate={{
                                        href: route(
                                            'admin.exams.duplicate',
                                            value.id,
                                        ),
                                        permission: Permission.EXAM_ADD,
                                        title: 'Duplicate this exam',
                                        method: 'post',
                                    }}
                                    destroy={{
                                        href: route(
                                            'admin.exams.destroy',
                                            value.id,
                                        ),
                                        permission: Permission.EXAM_DELETE,
                                        onClick: () => handleDelete(value.id),
                                    }}
                                />
                            )}
                        </Table.Cell>
                    </Table>
                </div>
            </div>

            {/* Rejection Reason Modal */}
            <Modal show={showRejectionModal} onClose={closeModal}>
                <div>
                    <form onSubmit={handleSubmit} className="p-6">
                        <div className="mt-6">
                            <InputLabel
                                htmlFor="rejection_reason"
                                value="Rejection Reason"
                                className="text-xl"
                                required
                            />

                            <textarea
                                id="rejection_reason"
                                name="rejection_reason"
                                onChange={(e) =>
                                    setData('rejection_reason', e.target.value)
                                }
                                rows={5}
                                className="form-input read-only:pointer-events-none read-only:cursor-not-allowed read-only:bg-[#eee] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[#eee] dark:read-only:bg-[#1b2e4b] dark:disabled:bg-[#1b2e4b]"
                                placeholder="Enter a reason"
                            />

                            <InputError
                                message={errors.rejection_reason}
                                className="mt-2"
                            />
                        </div>

                        <div className="mt-6 flex justify-center gap-3">
                            <SecondaryButton onClick={closeModal}>
                                Cancel
                            </SecondaryButton>

                            <PrimaryButton disabled={processing}>
                                Submit
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
