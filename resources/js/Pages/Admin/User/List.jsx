import Breadcrumb from '@/Components/Admin/Breadcrumb';
import Action from '@/Components/Admin/CustomTable/Partials/Action';
import Switch from '@/Components/Admin/CustomTable/Partials/Switch';
import Table from '@/Components/Admin/CustomTable/Table';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { getFilters, handleDataUpdate } from '@/helpers/crudHelper';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { processDate } from '@/utils/admin/dateUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, Link, useForm } from '@inertiajs/react';
import debounce from 'lodash/debounce';

export default function UserList({
    auth,
    users,
    pagination,
    assessmentClasses,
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

        post(route('admin.users.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handleFilterChange = debounce((value, index) => {
        const column = cols[index].field;

        const filters = getFilters(data.filters, column, value);

        handleDataUpdate('filters', filters, setData, transform);

        post(route('admin.users.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handlePageChange = (page) => {
        handleDataUpdate('page', page, setData, transform);

        post(route('admin.users.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const cols = [
        { field: 'sr_no', title: '#', sort: false, filter: false },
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
            field: 'assessment_class',
            title: 'Assessment Class',
            sort: true,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: [
                { value: '', label: 'All' },
                ...(assessmentClasses || [
                    { value: 'XII', label: 'XII' },
                    { value: 'X', label: 'X' },
                    { value: 'JEE', label: 'JEE' },
                    { value: 'NEET', label: 'NEET' },
                ]),
            ],
        },
        {
            field: 'school_name',
            title: 'School/Institute',
            sort: true,
            filter: true,
            type: 'string',
        },
        {
            field: 'created_at',
            title: 'Registration Date',
            sort: true,
            filter: true,
            type: 'daterange',
        },
        {
            field: 'is_active',
            title: 'Status',
            sort: true,
            filter: true,
            type: 'select',
            value: '',
            filterOptions: [
                { value: '', label: 'All' },
                { value: true, label: 'Active' },
                { value: false, label: 'Inactive' },
            ],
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

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Students List" />

            <Breadcrumb
                breadcrumbs={[
                    { to: '#', label: 'Students' },
                    { label: 'List' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Students List
                        </h5>

                        <div className="flex items-center gap-2">
                            <CheckAbility
                                auth={auth}
                                permission={Permission.USER_EDIT}
                            >
                                <Link
                                    href={route('admin.users.create')}
                                    className="btn btn-primary"
                                >
                                    <FontAwesomeIcon
                                        icon="fas fa-plus"
                                        className="mr-2 text-lg text-white"
                                    />
                                    Add New
                                </Link>
                            </CheckAbility>
                        </div>
                    </div>

                    <Table
                        data={users.data}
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
                        <Table.Cell field="email">
                            {({ value }) => (
                                <a href={`mailto:${value}`}>{value}</a>
                            )}
                        </Table.Cell>

                        <Table.Cell field="assessment_class">
                            {({ value }) => (
                                <span className="badge bg-primary/10 text-primary px-2 py-1 rounded">
                                    {value || 'N/A'}
                                </span>
                            )}
                        </Table.Cell>

                        <Table.Cell field="school_name">
                            {({ value }) => value || '-'}
                        </Table.Cell>

                        <Table.Cell field="is_active">
                            {({ value }) => (
                                <Switch
                                    auth={auth}
                                    permission={Permission.USER_EDIT}
                                    id={value.id}
                                    isActive={value.isActive}
                                    url={route(
                                        'admin.users.change-status',
                                        value.id,
                                    )}
                                    title={`Are you sure you want to {{ACTION}} this user?`}
                                />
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
                                            'admin.users.show',
                                            value.id,
                                        ),
                                        permission: Permission.USER_VIEW,
                                    }}
                                    edit={{
                                        href: route(
                                            'admin.users.edit',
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
