import InputError from '@/Components/Frontend/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import { Transition } from '@headlessui/react';
import { useForm, usePage } from '@inertiajs/react';
import { useMemo, useRef, useState } from 'react';
import Select from 'react-select';
import noimage from '../../../../../images/user-profile.png';

export default function UpdateProfileInformation({
    className = '',
    countries,
    assessmentClasses,
}) {
    const user = usePage().props.auth.user;

    const {
        data,
        setData,
        post,
        errors,
        processing,
        reset,
        recentlySuccessful,
    } = useForm({
        first_name: user?.first_name || '',
        last_name: user?.last_name || '',
        isd_code: user?.isd_code || '',
        mobile: user?.mobile || '',
        email: user?.email || '',
        assessment_class: user?.assessment_class || '',
        school_name: user?.school_name || '',
        profile_photo: null,
        profile_photo_url: user?.profile_photo
            ? user.profile_photo_url
            : noimage,
    });

    // Memoized values to avoid unnecessary recalculations
    const selectedIsdCode = useMemo(
        () =>
            countries.find((country) => country.value === data.isd_code) ||
            null,
        [data.isd_code, countries],
    );
    const selectedGradeClass = useMemo(
        () =>
            assessmentClasses.find(
                (grade) => grade.value === data.assessment_class,
            ) || null,
        [data.assessment_class, assessmentClasses],
    );

    const [previewImage, setPreviewImage] = useState(data.profile_photo_url);
    const fileInputRef = useRef(null);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setData('profile_photo', file);
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('profile.update'), {
            preserveScroll: true,
            forceFormData: true, // Ensures the request is sent as multipart/form-data
        });
    };

    return (
        <form onSubmit={submit}>
            <div>
                <div className="mb-5 md:mb-6 lg:mb-10">
                    <h6 className="mb-3 text-base font-bold text-gray-500 sm:mb-4 md:mb-5 md:text-xl md:leading-[26px] lg:mb-6">
                        Profile Photo
                    </h6>
                    <div>
                        <div className="relative h-[70px] min-h-[70px] w-[70px] min-w-[70px] rounded-full md:h-[70px] md:min-h-[70px] md:w-[70px] md:min-w-[70px] lg:h-[112px] lg:min-h-[112px] lg:w-[112px] lg:min-w-[112px]">
                            <img
                                src={previewImage}
                                alt="Profile"
                                className="h-[70px] min-h-[70px] w-[70px] min-w-[70px] rounded-full border border-gray-25 md:h-[70px] md:min-h-[70px] md:w-[70px] md:min-w-[70px] lg:h-[112px] lg:min-h-[112px] lg:w-[112px] lg:min-w-[112px]"
                            />

                            <div
                                className="absolute bottom-0 right-0 flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-white bg-blue-400 sm:h-8 sm:w-8"
                                onClick={() => fileInputRef.current?.click()} // Manually trigger file input
                            >
                                <span className="icon-edit-02 custom-icon text-[12px] text-white sm:text-base"></span>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="pointer-events-none absolute h-6 w-6 overflow-hidden rounded-full opacity-0 sm:h-8 sm:w-8"
                                />
                            </div>
                        </div>
                        <InputError
                            message={errors.profile_photo}
                            className="mt-2"
                        />
                    </div>
                </div>
            </div>
            <div>
                <div>
                    <h6 className="mb-3 text-base font-bold text-gray-500 sm:mb-4 md:mb-5 md:text-xl md:leading-[26px] lg:mb-6">
                        Profile Details
                    </h6>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/** First Name */}
                    <div>
                        <InputLabel htmlFor="first_name" value="First Name" />
                        <TextInput
                            id="first_name"
                            name="first_name"
                            value={data.first_name}
                            className="mt-1 block w-full"
                            autoComplete="given-name"
                            onChange={(e) =>
                                setData('first_name', e.target.value)
                            }
                            placeholder="Enter first name"
                        />
                        <InputError
                            message={errors.first_name}
                            className="mt-2"
                        />
                    </div>

                    {/** Last Name */}
                    <div>
                        <InputLabel htmlFor="last_name" value="Last Name" />
                        <TextInput
                            id="last_name"
                            name="last_name"
                            value={data.last_name}
                            className="mt-1 block w-full"
                            autoComplete="family-name"
                            onChange={(e) =>
                                setData('last_name', e.target.value)
                            }
                            placeholder="Enter last name"
                        />
                        <InputError
                            message={errors.last_name}
                            className="mt-2"
                        />
                    </div>

                    {/** Mobile Number */}
                    <div>
                        <InputLabel htmlFor="mobile" value="Phone number" />
                        <div className="flex items-center gap-2">
                            <div className="w-[125px]">
                                <Select
                                    name="isd_code"
                                    value={selectedIsdCode}
                                    options={countries}
                                    isClearable
                                    placeholder="Std code"
                                    onChange={(option) =>
                                        setData('isd_code', option?.value || '')
                                    }
                                    classNamePrefix="cmn-slect"
                                />
                            </div>
                            <div className="relative flex h-[42px] w-full items-center rounded-md border bg-white px-3 md:h-[48px]">
                                <span className="whitespace-nowrap px-2 text-sm text-gray-500">
                                    {selectedIsdCode?.isd_code}
                                </span>
                                <TextInput
                                    id="mobile"
                                    name="mobile"
                                    value={data.mobile}
                                    className="mt-1 block !h-[40px] w-full border-none pe-12"
                                    autoComplete="tel"
                                    onChange={(e) =>
                                        setData(
                                            'mobile',
                                            e.target.value.replace(
                                                /[^0-9]/g,
                                                '',
                                            ),
                                        )
                                    }
                                    placeholder="Enter mobile number"
                                />
                            </div>
                        </div>
                        <InputError message={errors.mobile} className="mt-2" />
                    </div>

                    {/** Email */}
                    <div>
                        <InputLabel htmlFor="email" value="Email" />
                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="mt-1 block w-full"
                            autoComplete="email"
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="Enter your email"
                        />
                        <InputError message={errors.email} className="mt-2" />
                    </div>

                    {/** Grade/Class */}
                    <div className="cmn-slct-dropdwon">
                        <InputLabel
                            htmlFor="assessment_class"
                            value="Grade/Class"
                        />
                        <Select
                            name="assessment_class"
                            value={selectedGradeClass}
                            options={assessmentClasses}
                            isClearable
                            placeholder="Select your current grade/class"
                            noOptionsMessage={() => 'No grade/class Found'}
                            onChange={(option) =>
                                setData('assessment_class', option?.value || '')
                            }
                            classNamePrefix="cmn-slect"
                        />
                        <InputError
                            message={errors.assessment_class}
                            className="mt-2"
                        />
                    </div>

                    {/** School Name */}
                    <div>
                        <InputLabel
                            htmlFor="school_name"
                            value="School/Institution Name"
                        />
                        <TextInput
                            id="school_name"
                            name="school_name"
                            value={data.school_name}
                            className="mt-1 block w-full"
                            autoComplete="organization"
                            onChange={(e) =>
                                setData('school_name', e.target.value)
                            }
                            placeholder="Enter your school/institution name"
                        />
                        <InputError
                            message={errors.school_name}
                            className="mt-2"
                        />
                    </div>
                </div>
            </div>

            {/** Buttons */}
            <div className="mt-5 flex items-center justify-end gap-[12px] sm:mt-6 md:mt-8 lg:mt-10 lg:gap-[16px]">
                <button
                    type="button"
                    className="flex items-center justify-center whitespace-nowrap rounded-sm border border-blue-100 bg-transparent px-4 py-3.5 text-xs font-semibold text-green-500 hover:border-green-500 hover:bg-green-500 hover:text-white sm:text-lg md:rounded-xl md:px-5 md:py-3 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                    onClick={(e) => {
                        e.preventDefault();
                        reset();
                        setPreviewImage(data.profile_photo_url); // Reset preview image
                    }}
                >
                    Cancel
                </button>

                <button
                    className="flex items-center justify-center whitespace-nowrap rounded-sm bg-blue-400 px-4 py-3.5 text-xs font-semibold text-white hover:bg-blue-300 sm:text-lg md:rounded-xl md:px-5 md:py-3 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                    disabled={processing}
                >
                    Save Changes
                </button>

                <Transition
                    show={recentlySuccessful}
                    enter="transition ease-in-out"
                    enterFrom="opacity-0"
                    leave="transition ease-in-out"
                    leaveTo="opacity-0"
                >
                    <p className="text-sm text-gray-600">Saved.</p>
                </Transition>
            </div>
        </form>
    );
}
