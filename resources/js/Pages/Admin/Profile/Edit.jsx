import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import ImageUploader from '@/Components/Admin/Form/ImageUploader';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useNavigate } from 'react-router-dom';

export default function Edit({ auth, success, error, uuid }) {
    const navigate = useNavigate();
    const user = auth.user;

    const { data, setData, errors, post, processing, isDirty } = useForm({
        name: user?.name ?? '',
        email: user?.email ?? '',
        mobile: user?.mobile ?? '',
        role: user?.roles?.[0].name ?? '',
        profile_photo: null,
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!isDirty) return navigate(-1);

        post(route('admin.profile.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };
    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Profile" />

            <Breadcrumb
                breadcrumbs={[
                    { to: route('admin.profile.show'), label: 'My Profile' },
                    { label: 'Update Password' },
                ]}
            />

            <div className="pt-5">
                <div className="panel">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Edit Profile
                        </h5>
                    </div>

                    <form className="space-y-5" onSubmit={handleSubmit}>
                        <div className="flex flex-col items-center">
                            <ImageUploader
                                id="profile_photo"
                                prevImage={user?.profile_photo_url}
                                onImageChange={(file) =>
                                    setData('profile_photo', file)
                                }
                            />
                            <InputError
                                message={errors.profile_photo}
                                className="mt-2"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div>
                                <InputLabel
                                    htmlFor="name"
                                    value="Name"
                                    required
                                />
                                <TextInput
                                    id="name"
                                    name="name"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    className="mt-1 block w-full"
                                />
                                <InputError
                                    message={errors.name}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <InputLabel
                                    htmlFor="email"
                                    value="Email Id"
                                    required
                                />
                                <TextInput
                                    id="email"
                                    value={data.email}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                    className="mt-1 block w-full"
                                />
                                <InputError
                                    message={errors.email}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <InputLabel
                                    htmlFor="mobile"
                                    value="Phone Number"
                                />
                                <TextInput
                                    id="mobile"
                                    value={data.mobile}
                                    onChange={(e) =>
                                        setData('mobile', e.target.value)
                                    }
                                    className="mt-1 block w-full"
                                />
                                <InputError
                                    message={errors.mobile}
                                    className="mt-2"
                                />
                            </div>
                            <div>
                                <InputLabel
                                    htmlFor="role"
                                    value="Role"
                                    required
                                />
                                <TextInput
                                    id="role"
                                    value={data.role}
                                    disabled
                                    className="mt-1 block w-full"
                                />
                            </div>
                        </div>
                        <div className="!mt-6 flex items-center justify-end gap-3">
                            <LinkButton href={route('admin.profile.show')}>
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
