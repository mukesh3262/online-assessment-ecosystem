import Table from '@/Components/Admin/CustomTable/Table';
import { router } from '@inertiajs/react';

export default function ShowExamTakers({ examTakers, id }) {
    const pagination = {
        current_page: examTakers.current_page ?? 1,
        total: examTakers.total ?? 0,
        offset: examTakers.per_page ?? 10,
        last_page: examTakers.last_page ?? 1,
    };

    const cols = [
        {
            field: 'full_name',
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
            field: 'mobile',
            title: 'Mobile',
            sort: false,
            filter: true,
            type: 'string',
        },
        {
            field: 'assessment_class',
            title: 'Assessment Class',
            sort: false,
            filter: true,
            type: 'select',
            value: '',
        },
    ];

    const handlePageChange = (page) => {
        router.post(
            route('admin.exams.show', id),
            { page: page },
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    };

    return (
        <Table
            data={examTakers.data}
            headerData={cols}
            currentPage={pagination.current_page}
            totalRecord={pagination.total}
            offset={pagination.offset}
            handlePageChange={handlePageChange}
            pagination={pagination}
        ></Table>
    );
}
