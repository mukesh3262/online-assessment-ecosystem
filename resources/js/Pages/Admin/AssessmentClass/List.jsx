import Breadcrumb from '@/Components/Admin/Breadcrumb';
import Action from '@/Components/Admin/CustomTable/Partials/Action';
import Switch from '@/Components/Admin/CustomTable/Partials/Switch';
import Table from '@/Components/Admin/CustomTable/Table';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { getFilters, handleDataUpdate } from '@/helpers/crudHelper';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, Link, useForm } from '@inertiajs/react';
import debounce from 'lodash/debounce';

export default function AssessmentClassList({
    auth,
    classes,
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

        post(route('admin.assessment-classes.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handleFilterChange = debounce((value, index) => {
        const column = cols[index].field;
        const filters = getFilters(data.filters, column, value);

        handleDataUpdate('filters', filters, setData, transform);

        post(route('admin.assessment-classes.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    }, 300);

    const handlePageChange = (page) => {
        handleDataUpdate('page', page, setData, transform);

        post(route('admin.assessment-classes.index'), {
            preserveScroll: true,
            preserveState: true,
            replace: true,
        });
    };

    const cols = [
        { field: 'sr_no', title: '#', sort: false, filter: false },
        {
            field: 'name',
            title: 'Class Code',
            sort: true,
            filter: true,
            type: 'string',
        },
        {
            field: 'display_name',
            title: 'Display Name',
            sort: true,
            filter: true,
            type: 'string',
        },
        {
            field: 'description',
            title: 'Description',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'sort_order',
            title: 'Sort Order',
            sort: true,
            filter: false,
            type: 'number',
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
        ...(auth?.permissions?.includes(Permission.ASSESSMENT_CLASS_EDIT) || 
            auth?.permissions?.includes(Permission.ASSESSMENT_CLASS_DELETE)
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
            <Head title="Assessment Classes" />

            <Breadcrumb
                breadcrumbs={[
                    { to: '#', label: 'Assessment Classes' },
                    { label: 'List' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Assessment Classes List
                        </h5>

                        <div className="flex items-center gap-2">
                            <CheckAbility
                                auth={auth}
                                permission={Permission.ASSESSMENT_CLASS_ADD}
                            >
                                <Link
                                    href={route('admin.assessment-classes.create')}
                                    className="btn btn-primary"
                                >
                                    <FontAwesomeIcon
                                        icon="fas fa-plus"
                                        className="mr-2 text-lg text-white"
                                    />
                                    Add Assessment Class
                                </Link>
                            </CheckAbility>
                        </div>
                    </div>

                    <Table
                        data={classes.data}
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
                            {({ value }) => (
                                <span className="font-semibold text-primary">
                                    {value}
                                </span>
                            )}
                        </Table.Cell>

                        <Table.Cell field="display_name">
                            {({ value }) => (
                                <span className="font-medium">{value}</span>
                            )}
                        </Table.Cell>

                        <Table.Cell field="description">
                            {({ value }) => (
                                <span className="text-sm text-gray-600">
                                    {value || 'No description'}
                                </span>
                            )}
                        </Table.Cell>

                        <Table.Cell field="sort_order">
                            {({ value }) => (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    {value}
                                </span>
                            )}
                        </Table.Cell>

                        <Table.Cell field="is_active">
                            {({ value, row }) => (
                                <CheckAbility
                                    auth={auth}
                                    permission={Permission.ASSESSMENT_CLASS_EDIT}
                                    fallback={
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                value
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}
                                        >
                                            {value ? 'Active' : 'Inactive'}
                                        </span>
                                    }
                                >
                                    <Switch
                                        auth={auth}
                                        permission={Permission.ASSESSMENT_CLASS_EDIT}
                                        id={row.id}
                                        isActive={value}
                                        url={route('admin.assessment-classes.change-status', row.id)}
                                        title={`Are you sure you want to {{ACTION}} this assessment class?`}
                                    />
                                </CheckAbility>
                            )}
                        </Table.Cell>

                        <Table.Cell field="action">
                            {({ row }) => (
                                <Action
                                    auth={auth}
                                    edit={{
                                        href: route('admin.assessment-classes.edit', row.id),
                                        permission: Permission.ASSESSMENT_CLASS_EDIT,
                                    }}
                                    destroy={{
                                        href: route('admin.assessment-classes.destroy', row.id),
                                        permission: Permission.ASSESSMENT_CLASS_DELETE,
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