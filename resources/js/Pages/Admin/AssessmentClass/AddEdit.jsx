import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useEffect } from 'react';

export default function AssessmentClassAddEdit({
    auth,
    assessmentClass,
    success,
    error,
    uuid,
}) {
    const { data, setData, post, put, errors, processing } = useForm({
        name: assessmentClass?.name ?? '',
        display_name: assessmentClass?.display_name ?? '',
        description: assessmentClass?.description ?? '',
        sort_order: assessmentClass?.sort_order ?? 0,
        is_active: assessmentClass?.is_active ?? true,
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        if (assessmentClass?.id) {
            put(route('admin.assessment-classes.update', assessmentClass.id), {
                preserveScroll: true,
            });
        } else {
            post(route('admin.assessment-classes.store'), {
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
            <Head title={`Assessment Classes ${assessmentClass?.id ? 'Edit' : 'Add'}`} />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.assessment-classes.index'),
                        label: 'Assessment Classes',
                    },
                    { label: assessmentClass?.id ? 'Edit' : 'Add' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Assessment Class {assessmentClass?.id ? 'Edit' : 'Add'}
                        </h5>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Class Code/Name */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="name"
                                    value="Class Code"
                                    required
                                />
                                <TextInput
                                    id="name"
                                    name="name"
                                    value={data.name}
                                    placeholder="e.g. XII, XI, X"
                                    onChange={(e) => setData('name', e.target.value)}
                                />
                                <InputError message={errors.name} className="mt-2" />
                            </div>

                            {/* Display Name */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="display_name"
                                    value="Display Name"
                                    required
                                />
                                <TextInput
                                    id="display_name"
                                    name="display_name"
                                    value={data.display_name}
                                    placeholder="e.g. Class XII (12th Grade)"
                                    onChange={(e) => setData('display_name', e.target.value)}
                                />
                                <InputError message={errors.display_name} className="mt-2" />
                            </div>

                            {/* Sort Order */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="sort_order"
                                    value="Sort Order"
                                    required
                                />
                                <TextInput
                                    id="sort_order"
                                    name="sort_order"
                                    type="number"
                                    value={data.sort_order}
                                    placeholder="e.g. 12"
                                    onChange={(e) => setData('sort_order', parseInt(e.target.value) || 0)}
                                />
                                <InputError message={errors.sort_order} className="mt-2" />
                                <p className="mt-1 text-sm text-gray-500">
                                    Lower numbers appear first in lists
                                </p>
                            </div>

                            {/* Active Status */}
                            <div className="mb-3">
                                <InputLabel value="Status" />
                                <div className="mt-2">
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={(e) => setData('is_active', e.target.checked)}
                                            className="form-checkbox"
                                        />
                                        <span className="ml-2">Active</span>
                                    </label>
                                </div>
                                <InputError message={errors.is_active} className="mt-2" />
                            </div>
                        </div>

                        {/* Description */}
                        <div className="mb-3">
                            <InputLabel
                                htmlFor="description"
                                value="Description (Optional)"
                            />
                            <textarea
                                id="description"
                                name="description"
                                value={data.description}
                                placeholder="Brief description of this class level..."
                                onChange={(e) => setData('description', e.target.value)}
                                className="form-input"
                                rows={3}
                            />
                            <InputError message={errors.description} className="mt-2" />
                        </div>

                        <div className="!mt-6 flex items-center justify-end gap-3">
                            <LinkButton href={route('admin.assessment-classes.index')}>
                                Cancel
                            </LinkButton>

                            <PrimaryButton disabled={processing}>
                                {assessmentClass?.id ? 'Update' : 'Create'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}