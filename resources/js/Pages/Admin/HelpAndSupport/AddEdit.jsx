import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import CKEditor5 from '@/Components/Admin/CKEditor5/Index';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { processDate } from '@/utils/admin/dateUtils';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import 'react-international-phone/style.css';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';

export default function HelpAndSupportAddEdit({
    auth,
    contact,
    users,
    selectedAssignedUser,
    enquiryTypes,
    selectedAssignedStatus = enquiryTypes?.[0],
    success,
    error,
    uuid,
}) {
    const [selectedUser, setSelectedUser] = useState(
        selectedAssignedUser ?? null,
    );
    const [selectedStatus, setSelectedStatus] = useState(
        selectedAssignedStatus ?? null,
    );

    const { data, setData, post, errors, processing, isDirty } = useForm({
        assigned_to: contact?.assigned_to?.id ?? selectedUser?.value,
        status: contact?.status ?? selectedStatus?.value,
        notes: contact?.notes ?? '',
    });

    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();

        // if (!isDirty) return navigate(-1);

        if (contact?.uuid) {
            post(route('admin.supports.update', contact?.uuid), {
                forceFormData: true,
                preserveScroll: true,
            });
        } else {
            // post(route('admin.supports.store'), {
            //     forceFormData: true,
            //     preserveScroll: true,
            // });
        }
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title={`Enquiry Pages ${contact?.uuid ? 'Edit' : 'Add'}`} />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.supports.index'),
                        label: 'Enquiry',
                    },
                    { label: contact?.uuid ? 'Edit' : 'Add' },
                ]}
            />

            <div className="pt-5">
                <div className="grid grid-cols-1 gap-5 text-center md:grid-cols-1">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Enquiry Detail
                            </h5>
                        </div>

                        <div className="mb-5">
                            <div>
                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Enquiry ID
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {contact?.enquiry_id}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Name
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {contact?.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Email
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {contact?.email ? (
                                                    <a
                                                        href="`mailto:${contact?.email}`"
                                                        className="text-primary hover:underline"
                                                    >
                                                        {contact?.email}
                                                    </a>
                                                ) : (
                                                    '-'
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Message
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {contact?.message}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Assigned To
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {contact?.assigned_to?.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Status
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {contact?.status}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Submission Date & Time
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {processDate(
                                                    contact?.created_at,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {/* Assign to */}
                                <div className="mb-3">
                                    <InputLabel
                                        htmlFor="assigned_to"
                                        value="Assign To"
                                    />

                                    <Select
                                        defaultValue={selectedUser}
                                        value={selectedUser}
                                        options={users}
                                        placeholder={'Select User'}
                                        onChange={(selected) => {
                                            setData(
                                                'assigned_to',
                                                selected?.value,
                                            );
                                            setSelectedUser(selected);
                                        }}
                                        noOptionsMessage={() => 'No User Found'}
                                    />

                                    <InputError
                                        message={errors.assigned_to}
                                        className="mt-2"
                                    />
                                </div>

                                {/* Change Status */}
                                <div className="mb-3">
                                    <InputLabel
                                        htmlFor="status"
                                        value="Status"
                                    />

                                    <Select
                                        defaultValue={selectedStatus}
                                        value={selectedStatus}
                                        options={enquiryTypes}
                                        placeholder={'Select Status'}
                                        onChange={(selected) => {
                                            setData('status', selected?.value);
                                            setSelectedStatus(selected);
                                        }}
                                        noOptionsMessage={() =>
                                            'No Status Found'
                                        }
                                    />

                                    <InputError
                                        message={errors.assigned_to}
                                        className="mt-2"
                                    />
                                </div>

                                {/* Notes */}
                                <div className="mb-3">
                                    <InputLabel htmlFor="notes" value="Notes" />

                                    <CKEditor5
                                        value={contact?.notes}
                                        onEditorChange={(value) =>
                                            setData('notes', value)
                                        }
                                    />

                                    <InputError
                                        message={errors.message}
                                        className="mt-2"
                                    />
                                </div>
                            </div>

                            <div className="!mt-6 flex items-center justify-end gap-3">
                                <LinkButton
                                    href={route('admin.supports.index')}
                                >
                                    Cancel
                                </LinkButton>

                                <PrimaryButton disabled={processing}>
                                    Save
                                </PrimaryButton>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            <div className="pt-5"></div>
        </AuthenticatedLayout>
    );
}
