import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import CKEditor5 from '@/Components/Admin/CKEditor5/Index';
import ImageUploader from '@/Components/Admin/Form/ImageUploader';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useNavigate } from 'react-router-dom';

export default function BannerAddEdit({
    auth,
    banner: { data: banner } = {},
    success,
    error,
    uuid,
}) {
    const { data, setData, post, errors, processing, isDirty } = useForm({
        id: banner?.id ?? '',
        title: banner?.title ?? '',
        description: banner?.description ?? '',
        target_location: banner?.target_location ?? '',
        attachment: null,
    });
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();

        if (banner?.id) {
            if (!isDirty) return navigate(-1);
            post(route('admin.banners.update', banner?.id), {
                forceFormData: true,
                preserveScroll: true,
            });
        } else {
            post(route('admin.banners.store'), {
                forceFormData: true,
                preserveScroll: true,
            });
        }
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title={`Banners ${banner?.id ? 'Edit' : 'Add'}`} />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.banners.index'),
                        label: 'Banners',
                    },
                    { label: banner?.id ? 'Edit' : 'Add' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Banners {banner?.id ? 'Edit' : 'Add'}
                        </h5>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Profile Photo */}
                        <div className="mb-3 flex flex-col items-center">
                            <ImageUploader
                                id="attachment"
                                prevImage={banner?.attachment_url}
                                onImageChange={(file) =>
                                    setData('attachment', file)
                                }
                            />
                            <InputError
                                message={errors.attachment}
                                className="mt-2"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Title */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="title"
                                    value="Title"
                                    required
                                />

                                <TextInput
                                    id="title"
                                    name="title"
                                    value={data.title}
                                    placeholder="Enter Title"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                />

                                <InputError
                                    message={errors.title}
                                    className="mt-2"
                                />
                            </div>

                            {/* Target Location */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="target_location"
                                    value="Target Location"
                                    required
                                />

                                <TextInput
                                    id="target_location"
                                    name="target_location"
                                    value={data.target_location}
                                    placeholder="Enter Target Location"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData(
                                            'target_location',
                                            e.target.value,
                                        )
                                    }
                                />

                                <InputError
                                    message={errors.target_location}
                                    className="mt-2"
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div className="mb-3">
                            <InputLabel
                                htmlFor="description"
                                value="Description"
                                required
                            />

                            <CKEditor5
                                value={data?.description}
                                onEditorChange={(value) =>
                                    setData('description', value)
                                }
                            />

                            <InputError
                                message={errors.description}
                                className="mt-2"
                            />
                        </div>

                        <div className="!mt-6 flex items-center justify-end gap-3">
                            <LinkButton href={route('admin.banners.index')}>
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
