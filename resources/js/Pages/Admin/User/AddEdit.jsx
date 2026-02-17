import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import ImageUploader from '@/Components/Admin/Form/ImageUploader';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';

export default function UserAddEdit({
    auth,
    user,
    assessmentClass,
    selectedAssessmentClass,
    success,
    error,
    uuid,
}) {
    const { data, setData, post, errors, processing, isDirty } = useForm({
        id: user?.uuid ?? '',
        first_name: user?.first_name ?? '',
        last_name: user?.last_name ?? '',
        email: user?.email ?? '',
        isd_code: user?.isd_code ?? '',
        mobile: user?.mobile ?? '',
        assessment_class: user?.assessment_class ?? '',
        school_name: user?.school_name ?? '',
        profile_photo: null,
    });
    const [selectedClass, setSelectedClass] = useState(
        selectedAssessmentClass ?? null,
    );
    const navigate = useNavigate();

    const handleClassChange = (selectedOption) => {
        setData('assessment_class', selectedOption?.value);
        setSelectedClass(selectedOption);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!isDirty) return navigate(-1);

        if (user?.uuid) {
            post(route('admin.users.update', user?.uuid), {
                forceFormData: true,
                preserveScroll: true,
            });
        } else {
            post(route('admin.users.store'), {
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
            <Head title={`Student Pages ${user?.uuid ? 'Edit' : 'Add'}`} />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.users.index'),
                        label: 'Students',
                    },
                    { label: user?.uuid ? 'Edit' : 'Add' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            Student {user?.uuid ? 'Edit' : 'Add'}
                        </h5>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* Profile Photo */}
                        <div className="mb-3 flex flex-col items-center">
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

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* First Name */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="first_name"
                                    value="First Name"
                                    required
                                />

                                <TextInput
                                    id="first_name"
                                    name="first_name"
                                    value={data.first_name}
                                    placeholder="Enter First Name"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData('first_name', e.target.value)
                                    }
                                />

                                <InputError
                                    message={errors.first_name}
                                    className="mt-2"
                                />
                            </div>

                            {/* Last Name */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="last_name"
                                    value="Last Name"
                                    required
                                />

                                <TextInput
                                    id="last_name"
                                    name="last_name"
                                    value={data.last_name}
                                    placeholder="Enter Last Name"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData('last_name', e.target.value)
                                    }
                                />

                                <InputError
                                    message={errors.last_name}
                                    className="mt-2"
                                />
                            </div>

                            {/* Email */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="email"
                                    value="Email Id"
                                    required
                                />

                                <TextInput
                                    id="email"
                                    name="email"
                                    value={data.email}
                                    placeholder="Enter Email Id"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData('email', e.target.value)
                                    }
                                />

                                <InputError
                                    message={errors.email}
                                    className="mt-2"
                                />
                            </div>

                            {/* Phone Number */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="mobile"
                                    value="Phone Number"
                                    required
                                />

                                <div>
                                    <PhoneInput
                                        inputClassName="form-input read-only:pointer-events-none read-only:cursor-not-allowed read-only:bg-[#eee] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[#eee] dark:read-only:bg-[#1b2e4b] dark:disabled:bg-[#1b2e4b]"
                                        countrySelectorStyleProps={{
                                            className: 'w-[60px]',
                                        }}
                                        value={
                                            data.isd_code &&
                                            `+${data.isd_code}${data.mobile}`
                                        }
                                        disableDialCodeAndPrefix={true}
                                        disableFormatting={true}
                                        onChange={(
                                            phone,
                                            {
                                                country: { dialCode },
                                                inputValue,
                                            },
                                        ) => {
                                            setData('isd_code', dialCode);
                                            setData('mobile', inputValue);
                                        }}
                                    />
                                </div>

                                <InputError
                                    message={errors.mobile}
                                    className="mt-2"
                                />
                            </div>

                            {/* Grade/Class */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="assessment_class"
                                    value="Grade/Class"
                                    required
                                />

                                <Select
                                    defaultValue={selectedClass}
                                    value={selectedClass}
                                    options={assessmentClass}
                                    placeholder={'Select Grade/Class'}
                                    onChange={handleClassChange}
                                    noOptionsMessage={() =>
                                        'No Grade/Class Found'
                                    }
                                />

                                <InputError
                                    message={errors.assessment_class}
                                    className="mt-2"
                                />
                            </div>

                            {/* School/Institute */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="school_name"
                                    value="School/Institute"
                                    required
                                />

                                <TextInput
                                    id="school_name"
                                    name="school_name"
                                    value={data.school_name}
                                    placeholder="Enter School/Institute"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData('school_name', e.target.value)
                                    }
                                />

                                <InputError
                                    message={errors.school_name}
                                    className="mt-2"
                                />
                            </div>
                        </div>

                        <div className="!mt-6 flex items-center justify-end gap-3">
                            <LinkButton href={route('admin.users.index')}>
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
