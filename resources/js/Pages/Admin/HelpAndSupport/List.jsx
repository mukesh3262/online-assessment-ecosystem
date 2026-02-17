import Breadcrumb from '@/Components/Admin/Breadcrumb';
import Action from '@/Components/Admin/CustomTable/Partials/Action';
import Table from '@/Components/Admin/CustomTable/Table';
import Checkbox from '@/Components/Admin/Form/Checkbox';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { getFilters, handleDataUpdate } from '@/helpers/crudHelper';
import { errorAlert, successAlert } from '@/helpers/sweet-alert';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { processDate } from '@/utils/admin/dateUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, router, useForm } from '@inertiajs/react';
import debounce from 'lodash/debounce';
import { useState } from 'react';

export default function HelpAndSupportList({
    auth,
    supports,
    pagination,
    success,
    error,
    uuid,
}) {
    const { data, setData, post, transform } = useForm({
        sort: { id: 'asc' },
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

        post(route('admin.supports.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handleFilterChange = debounce((value, index) => {
        const column = cols[index].field;

        const filters = getFilters(data.filters, column, value);

        handleDataUpdate('filters', filters, setData, transform);

        post(route('admin.supports.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handlePageChange = (page) => {
        handleDataUpdate('page', page, setData, transform);

        post(route('admin.supports.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const [selectedEnquiries, setSelectedEnquiries] = useState([]);

    const handleCheckboxChange = (id) => {
        setSelectedEnquiries((prevSelected) => {
            if (prevSelected.includes(id)) {
                return prevSelected.filter((item) => item !== id);
            } else {
                return [...prevSelected, id];
            }
        });
    };

    const handleSelectAll = () => {
        const allValues = supports?.data
            .filter((row) => row.status !== 'resolved')
            .map((row) => row.id);

        const allSelected = allValues.every((value) =>
            selectedEnquiries.includes(value),
        );

        if (allSelected) {
            setSelectedEnquiries([]);
        } else {
            setSelectedEnquiries(allValues);
        }
    };

    const cols = [
        {
            field: 'id',
            title: '#',
            sort: false,
            filter: true,
            type: 'checkbox',
        },
        {
            field: 'sr_no',
            title: 'SR No',
            sort: false,
            filter: false,
        },
        {
            field: 'enquiry_id',
            title: 'Enquiry ID',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'name',
            title: 'Name',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'email',
            title: 'Email',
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
            filterOptions: [
                { value: '', label: 'All' },
                { value: 'open', label: 'Open' },
                { value: 'in progress', label: 'In Progress' },
                { value: 'resolved', label: 'Resolved' },
            ],
        },
        {
            field: 'created_at',
            title: 'Submission Date',
            sort: false,
            filter: true,
            type: 'daterange',
        },
        {
            field: 'assigned_to.name',
            title: 'Assigned To',
            sort: false,
            filter: true,
            type: 'string',
        },
        ...(auth?.permissions?.includes(Permission.USER_VIEW)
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

    const handleMarkAsRead = () => {
        if (selectedEnquiries?.length === 0) {
            alert('Please select at least one enquiry.');
            return;
        }

        const csrfToken = document
            .querySelector('meta[name="csrf-token"]')
            .getAttribute('content');
        fetch(route('admin.supports.markAsRead'), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken,
            },
            body: JSON.stringify({
                enquiry_ids: selectedEnquiries,
            }),
        })
            .then((response) => response.json())
            .then((data) => {
                console.log('data', data);
                if (data.success) {
                    successAlert(data.success, true);
                    setSelectedEnquiries([]);
                    router.reload({});
                }
            })
            .catch((error) => {
                errorAlert(error.error, true);
                alert('There was an error marking the enquiries as resolved.');
            });
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Help & Support List" />

            <Breadcrumb
                breadcrumbs={[
                    { to: '#', label: 'Help & Support' },
                    { label: 'List' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Help & Support Management
                        </h5>

                        <div className="flex items-center gap-2">
                            <CheckAbility
                                auth={auth}
                                permission={Permission.USER_EDIT}
                            >
                                <button
                                    onClick={handleMarkAsRead}
                                    className="btn btn-primary"
                                    disabled={selectedEnquiries?.length === 0}
                                >
                                    <FontAwesomeIcon
                                        icon="fas fa-check"
                                        className="mr-2 text-lg text-white"
                                    />
                                    Mark as Resolved
                                </button>
                            </CheckAbility>
                        </div>
                    </div>

                    <Table
                        data={supports.data}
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
                            selectedEnquiries?.length === supports?.data?.length
                        }
                        pagination={pagination}
                    >
                        <Table.Cell field="id">
                            {({ value, row }) => {
                                const isResolved = row.status === 'resolved';
                                return (
                                    <Checkbox
                                        checked={selectedEnquiries.includes(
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

                        <Table.Cell field="email">
                            {({ value }) => (
                                <a href={`mailto:${value}`}>{value}</a>
                            )}
                        </Table.Cell>

                        <Table.Cell field="status">
                            {({ value }) => (
                                <a href={`mailto:${value}`}>{value}</a>
                            )}
                        </Table.Cell>

                        <Table.Cell field="created_at">
                            {({ value }) => processDate(value)}
                        </Table.Cell>

                        <Table.Cell field="action">
                            {({ value }) => (
                                <Action
                                    auth={auth}
                                    show={{
                                        href: route(
                                            'admin.supports.show',
                                            value.id,
                                        ),
                                        permission: Permission.USER_VIEW,
                                    }}
                                    edit={{
                                        href: route(
                                            'admin.supports.edit',
                                            value.id,
                                        ),
                                        permission: Permission.USER_EDIT,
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
