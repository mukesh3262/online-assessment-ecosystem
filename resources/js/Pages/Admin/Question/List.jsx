import Breadcrumb from '@/Components/Admin/Breadcrumb';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import Action from '@/Components/Admin/CustomTable/Partials/Action';
import Switch from '@/Components/Admin/CustomTable/Partials/Switch';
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
import { processDate } from '@/utils/admin/dateUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, Link, router, useForm } from '@inertiajs/react';
import debounce from 'lodash/debounce';
import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

export default function QuestionList({
    auth,
    questions,
    pagination,
    filterOptions,
    selectedQuestionStatus = filterOptions?.questionVerificationStatuses?.[0],
    success,
    error,
    uuid,
}) {
    const { theme } = useSelector((state) => state.themeConfig);
    const [isExporting, setIsExporting] = useState(false);

    const [selectedQuestions, setSelectedQuestions] = useState([]);
    const [showRejectionModal, setShowRejectionModal] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});
    const [selectedStatus, setSelectedStatus] = useState(
        selectedQuestionStatus ?? null,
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

        post(route('admin.questions.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handleFilterChange = debounce((value, index) => {
        const column = cols[index].field;

        const filters = getFilters(data.filters, column, value);

        handleDataUpdate('filters', filters, setData, transform);

        post(route('admin.questions.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handlePageChange = (page) => {
        handleDataUpdate('page', page, setData, transform);

        post(route('admin.questions.index'), {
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
        { field: 'sr_no', title: 'SR NO', sort: false, filter: false },
        {
            field: 'code',
            title: 'Question Code',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'question',
            title: 'Question Title',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'type',
            title: 'Type',
            sort: false,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: filterOptions?.questionTypes,
        },
        {
            field: 'tags',
            title: 'Tags',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'status',
            title: 'Verification Status',
            sort: false,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: filterOptions?.verificationStatuses,
        },
        {
            field: 'created_at',
            title: 'Added Date & Time',
            sort: false,
            filter: true,
            type: 'daterange',
        },
        {
            field: 'updated_at',
            title: 'Updated Date & Time',
            sort: false,
            filter: true,
            type: 'daterange',
        },
        {
            field: 'is_active',
            title: 'Status',
            sort: false,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: [
                { value: '', label: 'All' },
                { value: true, label: 'Active' },
                { value: false, label: 'Inactive' },
            ],
        },
        ...(auth?.permissions?.includes(Permission.QUESTION_EDIT) ||
        auth?.permissions?.includes(Permission.QUESTION_VIEW) ||
        auth?.permissions?.includes(Permission.QUESTION_DELETE) ||
        auth?.permissions?.includes(Permission.QUESTION_DUPLICATE)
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
                title: 'Are you sure you want to delete this question?',
                confirmButtonText: 'Yes, Delete',
                cancelButtonText: 'No, Keep',
                preConfirm: async () => {
                    destroy(route('admin.questions.destroy', id));
                },
            },
            theme,
        );
    };

    const handleExport = async (e) => {
        e.preventDefault();
        setIsExporting(true);
        try {
            const url = route('admin.questions.export');
            // Use axios to make the request
            const response = await axios({
                url,
                method: 'POST',
                responseType: 'blob', // Important for file downloads
                data: {
                    filters: data?.filters,
                    question_ids: selectedQuestions,
                },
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
                : `questions.csv`;

            link.href = downloadUrl;
            link.download = downloadName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            errorAlert(error || 'Failed to export file. Please try again.');
        } finally {
            setIsExporting(false);
        }
    };

    const handleCheckboxChange = (id) => {
        setSelectedQuestions((prevSelected) => {
            if (prevSelected.includes(id)) {
                return prevSelected.filter((item) => item !== id);
            } else {
                return [...prevSelected, id];
            }
        });
    };

    const closeModal = () => {
        setShowRejectionModal(false);

        clearErrors();
        reset();
        setSelectedQuestions([]);
        setSelectedStatus(filterOptions?.questionVerificationStatuses?.[0]);
        console.log('close modal');
    };

    const handleSelectAll = () => {
        const allValues = questions?.data
            .filter((row) => row.status?.value !== 'rejected')
            .map((row) => row.id);

        const allSelected = allValues.every((value) =>
            selectedQuestions.includes(value),
        );

        if (allSelected) {
            setSelectedQuestions([]);
        } else {
            setSelectedQuestions(allValues);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!data?.rejection_reason) {
            setErrors({ rejection_reason: 'Rejection reason is required.' });
            return;
        }
        await submitQuestionChangeStatus('rejected', data?.rejection_reason);
        setShowRejectionModal(false); // Close modal on success
    };

    const handleQuestionChangeStatus = async (status) => {
        if (selectedQuestions?.length === 0) {
            errorAlert('Please select at least one question.', true);
            return;
        }
        setSelectedStatus(status);
        if (status?.value === 'rejected') {
            setShowRejectionModal(true); // Show modal for rejection reason
            return;
        }
        await submitQuestionChangeStatus(status?.value);
    };

    const submitQuestionChangeStatus = async (
        status,
        rejectionReason = null,
    ) => {
        setProcessing(true);
        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                .getAttribute('content');
            const response = await fetch(
                route('admin.questions.changeAllQuestionsStatus'),
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    body: JSON.stringify({
                        question_ids: selectedQuestions,
                        verification_status: status,
                        rejection_reason: rejectionReason,
                    }),
                },
            );
            const result = await response.json();
            if (result.success) {
                successAlert(result.success, true);
                setSelectedQuestions([]);
                setSelectedStatus(
                    filterOptions?.questionVerificationStatuses?.[0],
                );
                router.reload({ only: ['questions'] });
            }
        } catch (error) {
            errorAlert(
                error?.message || 'Failed to update question status.',
                true,
            );
        } finally {
            setProcessing(false);
        }
    };

    const handleDeleteAllQuestions = async (status) => {
        try {
            if (selectedQuestions?.length === 0) {
                errorAlert('Please select at least one question.', true);
                return;
            }

            sweetAlert(
                true,
                {
                    title: 'Are you sure you want to delete all questions?',
                    confirmButtonText: 'Yes, Delete All',
                    cancelButtonText: 'No, Keep',
                    preConfirm: async () => {
                        const csrfToken = document
                            .querySelector('meta[name="csrf-token"]')
                            .getAttribute('content');
                        const response = await fetch(
                            route('admin.questions.deleteAllQuestions'),
                            {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    Accept: 'application/json',
                                    'X-CSRF-TOKEN': csrfToken,
                                },
                                body: JSON.stringify({
                                    question_ids: selectedQuestions,
                                }),
                            },
                        );
                        const result = await response.json();
                        if (result.success) {
                            successAlert(result.success, true);
                            setSelectedQuestions([]);
                            router.reload({ only: ['questions'] });
                        }
                    },
                },
                theme,
            );
        } catch (error) {
            errorAlert(
                error?.message || 'An error occurred while delete questions.',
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
            <Head title="Questions List" />

            <Breadcrumb
                breadcrumbs={[
                    { to: '#', label: 'Questions' },
                    { label: 'List' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Questions List
                        </h5>

                        <div className="flex items-center gap-2">
                            <CheckAbility
                                auth={auth}
                                permission={Permission.QUESTION_ADD}
                            >
                                <Link
                                    href={route('admin.questions.create')}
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
                                permission={Permission.QUESTION_VIEW}
                            >
                                <PrimaryButton
                                    onClick={handleExport}
                                    className="btn btn-primary"
                                    disabled={isExporting}
                                >
                                    <FontAwesomeIcon
                                        icon="fas fa-file-arrow-down"
                                        className="mr-2 text-lg text-white"
                                    />
                                    Export
                                </PrimaryButton>
                            </CheckAbility>
                            <CheckAbility
                                auth={auth}
                                permission={Permission.QUESTION_EDIT}
                            >
                                <div className="flex gap-2">
                                    <button
                                        onClick={() =>
                                            handleQuestionChangeStatus({
                                                value: 'approved',
                                                label: 'Approved',
                                            })
                                        }
                                        className="btn btn-success px-3 py-2 text-sm"
                                        disabled={
                                            selectedQuestions?.length === 0 ||
                                            processing
                                        }
                                        title="Approve selected questions"
                                    >
                                        <FontAwesomeIcon
                                            icon="fas fa-check"
                                            className="mr-1"
                                        />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() =>
                                            handleQuestionChangeStatus({
                                                value: 'rejected',
                                                label: 'Rejected',
                                            })
                                        }
                                        className="btn btn-warning px-3 py-2 text-sm"
                                        disabled={
                                            selectedQuestions?.length === 0 ||
                                            processing
                                        }
                                        title="Reject selected questions"
                                    >
                                        <FontAwesomeIcon
                                            icon="fas fa-times"
                                            className="mr-1"
                                        />
                                        Reject
                                    </button>
                                    <button
                                        onClick={() =>
                                            handleQuestionChangeStatus({
                                                value: 'pending',
                                                label: 'Pending',
                                            })
                                        }
                                        className="btn btn-secondary px-3 py-2 text-sm"
                                        disabled={
                                            selectedQuestions?.length === 0 ||
                                            processing
                                        }
                                        title="Mark selected questions as pending"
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
                                permission={Permission.QUESTION_EDIT}
                            >
                                <button
                                    onClick={handleDeleteAllQuestions}
                                    className="btn btn-danger"
                                    disabled={selectedQuestions?.length === 0}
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

                    {selectedQuestions?.length > 0 && (
                        <div className="mb-4 rounded-md border border-blue-200 bg-blue-50 p-3 dark:border-blue-800 dark:bg-blue-900/20">
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                                <FontAwesomeIcon
                                    icon="fas fa-info-circle"
                                    className="mr-2"
                                />
                                {selectedQuestions.length} question(s) selected.
                                Use the Approve, Reject, or Pending buttons
                                above to change their status.
                            </p>
                        </div>
                    )}

                    <Table
                        data={questions?.data}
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
                            selectedQuestions?.length ===
                            questions?.data?.length
                        }
                        pagination={pagination}
                    >
                        <Table.Cell field="id">
                            {({ value, row }) => {
                                const isResolved =
                                    row.status?.value == 'rejected';
                                return (
                                    <Checkbox
                                        checked={selectedQuestions.includes(
                                            value,
                                        )}
                                        onChange={() =>
                                            handleCheckboxChange(value)
                                        }
                                        disabled={isResolved}
                                    />
                                );
                            }}
                        </Table.Cell>
                        <Table.Cell field="question">
                            {({ value }) => (
                                <p
                                    dangerouslySetInnerHTML={{
                                        __html: value.substring(0, 50) + '...',
                                    }}
                                ></p>
                            )}
                        </Table.Cell>

                        <Table.Cell field="created_at">
                            {({ value }) => processDate(value)}
                        </Table.Cell>

                        <Table.Cell field="updated_at">
                            {({ value }) => processDate(value)}
                        </Table.Cell>

                        <Table.Cell field="type">
                            {({ value }) => value?.label || value || 'N/A'}
                        </Table.Cell>

                        <Table.Cell field="status">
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
                                        {value?.label || value?.value || 'N/A'}
                                    </span>
                                );
                            }}
                        </Table.Cell>

                        <Table.Cell field="is_active">
                            {({ value }) => (
                                <Switch
                                    auth={auth}
                                    permission={Permission.QUESTION_EDIT}
                                    id={value.id}
                                    isActive={value.isActive}
                                    url={route(
                                        'admin.questions.change-status',
                                        value.id,
                                    )}
                                    title={`Are you sure you want to {{ACTION}} this question?`}
                                />
                            )}
                        </Table.Cell>

                        <Table.Cell field="action">
                            {({ value }) => (
                                <div className="flex items-center space-x-2">
                                    <Action
                                        auth={auth}
                                        show={{
                                            href: route(
                                                'admin.questions.show',
                                                value.id,
                                            ),
                                            title: 'View',
                                            permission:
                                                Permission.QUESTION_VIEW,
                                        }}
                                        edit={{
                                            href: route(
                                                'admin.questions.edit',
                                                value.id,
                                            ),
                                            title: 'Edit',
                                            permission:
                                                Permission.QUESTION_EDIT,
                                        }}
                                        destroy={{
                                            href: route(
                                                'admin.questions.destroy',
                                                value.id,
                                            ),
                                            title: 'Delete',
                                            permission:
                                                Permission.QUESTION_DELETE,
                                            onClick: () =>
                                                handleDelete(value.id),
                                        }}
                                        duplicate={{
                                            href: route(
                                                'admin.questions.duplicate',
                                                value.id,
                                            ),
                                            title: 'Duplicate',
                                            permission:
                                                Permission.QUESTION_DUPLICATE,
                                        }}
                                    />
                                </div>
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
