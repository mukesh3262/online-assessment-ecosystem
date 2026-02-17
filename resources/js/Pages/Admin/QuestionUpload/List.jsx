import Breadcrumb from '@/Components/Admin/Breadcrumb';
import Action from '@/Components/Admin/CustomTable/Partials/Action';
import Table from '@/Components/Admin/CustomTable/Table';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { getFilters, handleDataUpdate } from '@/helpers/crudHelper';
import { sweetAlert } from '@/helpers/sweet-alert';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { processDate } from '@/utils/admin/dateUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, Link, useForm, router } from '@inertiajs/react';
import debounce from 'lodash/debounce';
import { useSelector } from 'react-redux';
import { useEffect, useRef } from 'react';

export default function QuestionUploadList({
    auth,
    questionUploads,
    pagination,
    filterOptions,
    success,
    error,
    uuid,
}) {
    const { theme } = useSelector((state) => state.themeConfig);

    const {
        data,
        setData,
        post,
        transform,
        delete: destroy,
    } = useForm({
        sort: { id: 'asc' },
        filters: [],
        columnFilter: true,
        currentPage: 1,
        totalRecord: 0,
        offset: 10,
        page: 1,
    });

    const pollingRef = useRef(null);

    // Auto-refresh for in-progress uploads
    useEffect(() => {
        // Ensure questionUploads is an array before filtering
        const uploadsArray = Array.isArray(questionUploads) ? questionUploads : [];
        const inProgressUploads = uploadsArray.filter(upload => 
            upload.status === 'in_queue' || upload.status === 'uploading'
        );

        if (inProgressUploads.length > 0) {
            // Poll every 5 seconds for updates
            pollingRef.current = setInterval(() => {
                // Check specific uploads that are in progress
                inProgressUploads.forEach(upload => {
                    fetch(route('admin.uploads.progress', upload.id))
                        .then(response => response.json())
                        .then(data => {
                            // If status has changed, refresh the entire list
                            if (data.upload_status !== upload.status) {
                                router.reload({ 
                                    preserveScroll: true, 
                                    preserveState: true,
                                    only: ['questionUploads']
                                });
                            }
                        })
                        .catch(error => {
                            console.warn('Failed to check upload progress:', error);
                        });
                });
            }, 5000);
        }

        return () => {
            if (pollingRef.current) {
                clearInterval(pollingRef.current);
            }
        };
    }, [questionUploads]);
    
    // Ensure questionUploads is always an array for rendering
    const uploadsArray = Array.isArray(questionUploads) ? questionUploads : [];

    const handleSortChange = debounce((column) => {
        let currentSorting = Object.values(data.sort);

        let sortBy = currentSorting[0] === 'desc' ? 'asc' : 'desc';

        handleDataUpdate('sort', { [column]: sortBy }, setData, transform);

        post(route('admin.uploads.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handleFilterChange = debounce((value, index) => {
        const column = cols[index].field;

        const filters = getFilters(data.filters, column, value);

        handleDataUpdate('filters', filters, setData, transform);

        post(route('admin.uploads.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handlePageChange = (page) => {
        handleDataUpdate('page', page, setData, transform);

        post(route('admin.uploads.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const cols = [
        { field: 'sr_no', title: '#', sort: false, filter: false },
        {
            field: 'name',
            title: 'File Name',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'uploaded_by.name',
            title: 'Uploaded By',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'status',
            title: 'Status',
            sort: false,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: filterOptions?.uploadStatuses,
            render: (item) => {
                const getStatusBadge = (status, upload) => {
                    const baseClasses = "px-3 py-1 rounded-full text-sm font-medium flex items-center gap-2";
                    
                    switch (status) {
                        case 'in_queue':
                            return (
                                <span className={`${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300`}>
                                    <FontAwesomeIcon icon="fas fa-clock" className="animate-pulse" />
                                    In Queue
                                    {upload.total_rows && (
                                        <span className="text-xs ml-2">
                                            ({upload.total_rows} questions)
                                        </span>
                                    )}
                                </span>
                            );
                        case 'uploading':
                            const progress = upload.successful_rows && upload.total_rows 
                                ? Math.round((upload.successful_rows / upload.total_rows) * 100) 
                                : 0;
                            return (
                                <div className="space-y-1">
                                    <span className={`${baseClasses} bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300`}>
                                        <FontAwesomeIcon icon="fas fa-cog" className="animate-spin" />
                                        Processing... {progress}%
                                    </span>
                                    {upload.total_rows && (
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div 
                                                className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                                                style={{ width: `${progress}%` }}
                                            ></div>
                                        </div>
                                    )}
                                </div>
                            );
                        case 'uploaded':
                            return (
                                <span className={`${baseClasses} bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300`}>
                                    <FontAwesomeIcon icon="fas fa-check-circle" />
                                    Completed
                                    {upload.successful_rows && (
                                        <span className="text-xs ml-2">
                                            ({upload.successful_rows} questions)
                                        </span>
                                    )}
                                </span>
                            );
                        case 'failed':
                            return (
                                <span className={`${baseClasses} bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300`}>
                                    <FontAwesomeIcon icon="fas fa-exclamation-circle" />
                                    Failed
                                    {upload.failed_rows && (
                                        <span className="text-xs ml-2">
                                            ({upload.failed_rows} errors)
                                        </span>
                                    )}
                                </span>
                            );
                        default:
                            return (
                                <span className={`${baseClasses} bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300`}>
                                    {status}
                                </span>
                            );
                    }
                };
                
                return getStatusBadge(item.status, item);
            }
        },
        {
            field: 'created_at',
            title: 'Uploaded Date & Time',
            sort: false,
            filter: true,
            type: 'daterange',
        },
        ...(auth?.permissions?.includes(Permission.QUESTION_UPLOAD_VIEW) ||
        auth?.permissions?.includes(Permission.QUESTION_UPLOAD_DELETE)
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
                title: 'Are you sure you want to delete this upload?',
                confirmButtonText: 'Yes, Delete',
                cancelButtonText: 'No, Keep',
                preConfirm: async () => {
                    destroy(route('admin.uploads.destroy', id));
                },
            },
            theme,
        );
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Uploads List" />

            <Breadcrumb
                breadcrumbs={[{ to: '#', label: 'Uploads' }, { label: 'List' }]}
            />

            <div className="pt-5">
                {uploadsArray.some(upload => upload.status === 'in_queue') && (
                    <div className="mb-4 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md dark:bg-yellow-900/20 dark:border-yellow-600">
                        <div className="flex">
                            <div className="flex-shrink-0">
                                <FontAwesomeIcon icon="fas fa-info-circle" className="text-yellow-400" />
                            </div>
                            <div className="ml-3">
                                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                                    <strong>Processing Queue:</strong> Your uploads are being processed in the background. 
                                    Large files may take several minutes. This page will auto-update to show progress.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
                
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <div className="flex items-center gap-3">
                            <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                                Uploads List
                            </h5>
                            {uploadsArray.some(upload => upload.status === 'in_queue' || upload.status === 'uploading') && (
                                <div className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                                    <FontAwesomeIcon icon="fas fa-sync-alt" className="animate-spin" />
                                    <span>Auto-updating every 5 seconds</span>
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <CheckAbility
                                auth={auth}
                                permission={Permission.QUESTION_UPLOAD_ADD}
                            >
                                <Link
                                    href={route('admin.uploads.create')}
                                    className="btn btn-primary"
                                >
                                    <FontAwesomeIcon
                                        icon="fas fa-file-arrow-up"
                                        className="mr-2 text-lg text-white"
                                    />
                                    Import
                                </Link>
                            </CheckAbility>
                        </div>
                    </div>

                    <Table
                        data={questionUploads?.data}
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
                        <Table.Cell field="name">
                            {({ value, row }) => {
                                return (
                                    <a
                                        href={row.file_url}
                                        className="text-primary"
                                    >
                                        {value}
                                    </a>
                                );
                            }}
                        </Table.Cell>

                        <Table.Cell field="created_at">
                            {({ value }) => processDate(value)}
                        </Table.Cell>

                        <Table.Cell field="status">
                            {({ value }) => {
                                const classes = {
                                    in_queue: 'bg-gray-100 text-gray-600',
                                    uploading: 'bg-amber-100 text-amber-600',
                                    uploaded: 'bg-green-100 text-green-600',
                                    failed: 'bg-red-100 text-red-600',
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

                        <Table.Cell field="action">
                            {({ value }) => (
                                <Action
                                    auth={auth}
                                    show={{
                                        href: route(
                                            'admin.uploads.show',
                                            value.id,
                                        ),
                                        permission:
                                            Permission.QUESTION_UPLOAD_VIEW,
                                    }}
                                    destroy={{
                                        href: route(
                                            'admin.uploads.destroy',
                                            value.id,
                                        ),
                                        permission:
                                            Permission.QUESTION_UPLOAD_DELETE,
                                        onClick: () => handleDelete(value.id),
                                    }}
                                />
                            )}
                        </Table.Cell>
                    </Table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
