import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, router } from '@inertiajs/react';

export default function SubjectList({
    auth,
    subjects,
    success,
    error,
    uuid,
}) {
    const handleEdit = (subject) => {
        router.get(route('admin.subjects.edit', subject.id));
    };

    const handleDelete = (subject) => {
        if (window.confirm(`Are you sure you want to delete "${subject.name}"?`)) {
            router.delete(route('admin.subjects.destroy', subject.id));
        }
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Subjects" />

            <Breadcrumb
                breadcrumbs={[
                    { label: 'Subjects' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Subjects
                        </h5>

                        <div className="flex items-center gap-2">
                            <LinkButton href={route('admin.subjects.create')}>
                                <FontAwesomeIcon
                                    icon="fas fa-plus"
                                    className="mr-2 text-lg text-white"
                                />
                                Add Subject
                            </LinkButton>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Subject Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {subjects?.data?.map((subject) => (
                                    <tr key={subject.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="font-semibold text-primary">
                                                {subject.name}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => handleEdit(subject)}
                                                    className="btn btn-outline-primary btn-sm"
                                                    title="Edit"
                                                >
                                                    <FontAwesomeIcon icon="fas fa-edit" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(subject)}
                                                    className="btn btn-outline-danger btn-sm"
                                                    title="Delete"
                                                >
                                                    <FontAwesomeIcon icon="fas fa-trash" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}