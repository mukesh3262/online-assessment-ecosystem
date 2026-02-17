import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function RoleAddEdit({
    auth,
    role: { data: role } = {},
    permissions,
    attachedPermissions,
    success,
    error,
    uuid,
}) {
    const { data, setData, post, patch, errors, processing } = useForm({
        id: role?.id ?? '',
        name: role?.name ?? '',
        permissions: attachedPermissions || [],
    });
    const [selectedPermissions, setSelectedPermissions] = useState(
        attachedPermissions || [],
    );

    // Group permissions by module
    const groupedPermissions = permissions.reduce((acc, perm) => {
        if (!acc[perm.module]) acc[perm.module] = [];
        acc[perm.module].push(perm);
        return acc;
    }, {});

    // Toggle permission
    const togglePermission = (value) => {
        setSelectedPermissions((prev) => {
            const updatedPermissions = prev.includes(value)
                ? prev.filter((p) => p !== value)
                : [...prev, value];

            setData('permissions', updatedPermissions);

            return updatedPermissions;
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (role?.id) {
            patch(route('admin.roles.update', role?.id));
        } else {
            post(route('admin.roles.store'));
        }
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title={`Roles ${role?.id ? 'Edit' : 'Add'}`} />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.roles.index'),
                        label: 'Roles',
                    },
                    { label: role?.id ? 'Edit' : 'Add' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Roles {role?.id ? 'Edit' : 'Add'}
                        </h5>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <InputLabel htmlFor="name" value="Name" required />

                            <TextInput
                                id="name"
                                name="name"
                                value={data.name}
                                placeholder="Enter Role Name"
                                isFocused={true}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                            />

                            <InputError
                                message={errors.name}
                                className="mt-2"
                            />
                        </div>

                        <div className="mb-3">
                            <InputLabel
                                htmlFor="permissions"
                                value="Permissions"
                                required
                            />

                            <table className="w-full border border-gray-300">
                                <thead>
                                    <tr className="bg-gray-200">
                                        <th className="border border-gray-300 p-2 text-left">
                                            Module name
                                        </th>
                                        <th className="border border-gray-300 p-2 text-left">
                                            Permissions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(groupedPermissions).map(
                                        ([module, perms], index) => (
                                            <tr
                                                key={index}
                                                className="border-b"
                                            >
                                                <td className="border border-gray-300 p-2 font-semibold">
                                                    {module}
                                                </td>
                                                <td className="border border-gray-300 p-2">
                                                    {perms.map((perm) => (
                                                        <label
                                                            key={perm.value}
                                                            className="mr-4 inline-block"
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                className="mr-1"
                                                                checked={selectedPermissions.includes(
                                                                    perm.value,
                                                                )}
                                                                onChange={() =>
                                                                    togglePermission(
                                                                        perm.value,
                                                                    )
                                                                }
                                                            />
                                                            {perm.label}
                                                        </label>
                                                    ))}
                                                </td>
                                            </tr>
                                        ),
                                    )}
                                </tbody>
                            </table>

                            <InputError
                                message={errors.permissions}
                                className="mt-2"
                            />
                        </div>

                        <div className="!mt-6 flex items-center justify-end gap-3">
                            <LinkButton href={route('admin.roles.index')}>
                                Cancel
                            </LinkButton>

                            <PrimaryButton disabled={processing}>
                                Save
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
