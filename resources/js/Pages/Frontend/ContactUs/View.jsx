import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { Textarea } from '@headlessui/react';
import { useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function View({ status }) {
    const { siteSettings } = usePage().props;
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            name: '',
            email: '',
            message: '',
        });

    const [showStatus, setShowStatus] = useState(!!status);
    useEffect(() => {
        if (status) {
            setShowStatus(true);
            const timer = setTimeout(() => {
                setShowStatus(false);
            }, 3000); // 3 seconds

            return () => clearTimeout(timer);
        }
    }, [status]);

    const submit = (e) => {
        e.preventDefault();
        post(route('contact-us.store'), {
            onSuccess: () => reset('name', 'email', 'message'),
        });
    };

    return (
        <AuthenticatedLayout>
            <div className="lg:pt-6">
                <div className="custom-container">
                    <div className="my-6 grid grid-cols-1 gap-5 md:my-8 lg:my-10 lg:grid-cols-2 lg:gap-6">
                        <div>
                            <div className="cmn-heading">
                                <span className="mb-1 block text-base font-semibold text-green-900 sm:mb-2">
                                    Contact Us
                                </span>
                                <h2 className="mb-1.5 text-lg font-bold sm:mb-3.5 sm:text-2xl md:mb-4 md:text-3xl lg:text-4xl lg:leading-[42px] xl:mb-5">
                                    We're here to help!
                                </h2>
                                <p className="mb-5 text-[15px] font-normal leading-[26px] text-gray-400 sm:text-base md:mb-7 lg:mb-8 xl:mb-10">
                                    We're here to help! Reach out to us for
                                    guidance and support to enhance your journey
                                    and success.
                                </p>
                            </div>
                            <div className="space-y-3 md:space-y-5 lg:space-y-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-primary-extra-light sm:min-h-[50px] sm:min-w-[50px] md:rounded-xl lg:min-h-[64px] lg:min-w-[64px] lg:rounded-2xl">
                                        <span className="icon-mail-01 custom-icon text-xl text-blue-400 sm:text-xl md:text-2xl lg:text-[32px]"></span>
                                    </div>
                                    <div className="sm:space-y-0.5">
                                        <h6 className="text-base font-semibold text-gray-500 sm:text-lg md:text-xl">
                                            Email
                                        </h6>
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            {siteSettings?.contact_email ||
                                                'contact@xamnow.com'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-primary-extra-light sm:min-h-[50px] sm:min-w-[50px] md:rounded-xl lg:min-h-[64px] lg:min-w-[64px] lg:rounded-2xl">
                                        <span className="icon-call-02 custom-icon text-xl text-blue-400 sm:text-xl md:text-2xl lg:text-[32px]"></span>
                                    </div>
                                    <div className="sm:space-y-0.5">
                                        <h6 className="text-base font-semibold text-gray-500 sm:text-lg md:text-xl">
                                            Phone
                                        </h6>
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            {siteSettings?.contact_phone ||
                                                '+1-234-567-890'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-primary-extra-light sm:min-h-[50px] sm:min-w-[50px] md:rounded-xl lg:min-h-[64px] lg:min-w-[64px] lg:rounded-2xl">
                                        <span className="icon-clock-01 custom-icon text-xl text-blue-400 sm:text-xl md:text-2xl lg:text-[32px]"></span>
                                    </div>
                                    <div className="sm:space-y-0.5">
                                        <h6 className="text-base font-semibold text-gray-500 sm:text-lg md:text-xl">
                                            Support Hours
                                        </h6>
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            {siteSettings?.support_hours ||
                                                'Monday – Saturday, 9:00 AM – 7:00 PM'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={submit}>
                            <div className="rounded-lg p-5 shadow-custom2 sm:rounded-xl sm:p-6 lg:rounded-2xl">
                                <div>
                                    <h6 className="mb-2 text-lg font-bold text-gray-500 sm:text-[22px] md:text-2xl">
                                        Send Us a Message
                                    </h6>
                                    <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                        Fill in the details below and we will
                                        respond within 24 hours
                                    </p>
                                </div>

                                {showStatus && (
                                    <div className="mt-4 text-sm font-medium text-green-600 dark:text-green-400">
                                        {status}
                                    </div>
                                )}

                                <div className="mt-5 sm:mt-6">
                                    <div className="mb-4">
                                        <InputLabel
                                            htmlFor="Name"
                                            value="Name"
                                        />
                                        <TextInput
                                            id="name"
                                            name="name"
                                            value={data.name}
                                            className="mt-1 block w-full"
                                            autoComplete="name"
                                            isFocused={true}
                                            onChange={(e) => {
                                                setData('name', e.target.value);
                                                clearErrors('name');
                                            }}
                                            placeholder="Enter Name"
                                        />

                                        <InputError
                                            message={errors.name}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <InputLabel
                                            htmlFor="Email"
                                            value="Email"
                                        />

                                        <TextInput
                                            type="email"
                                            id="email"
                                            name="email"
                                            value={data.email}
                                            className="mt-1 block w-full"
                                            autoComplete="email"
                                            onChange={(e) => {
                                                setData(
                                                    'email',
                                                    e.target.value,
                                                );
                                                clearErrors('email');
                                            }}
                                            placeholder="Enter email"
                                        />

                                        <InputError
                                            message={errors.email}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="">
                                        <InputLabel
                                            htmlFor="Your Message"
                                            value="Your Message"
                                        />

                                        <Textarea
                                            id="message"
                                            name="message"
                                            value={data.message}
                                            className="md:rounded-xlmt-1 mt-1 block h-auto max-h-[300px] min-h-[42px] w-full resize-none rounded-md border-gray-50 bg-white px-3 pt-2.5 shadow-none !ring-0 placeholder:text-gray-300 focus:border-gray-50 disabled:border-gray-300 disabled:bg-gray-200 disabled:text-gray-600 dark:border-gray-700 md:min-h-[106px] md:!rounded-xl md:pt-3"
                                            autoComplete="message"
                                            placeholder="Please type your message here..."
                                            onChange={(e) => {
                                                setData(
                                                    'message',
                                                    e.target.value,
                                                );
                                                clearErrors('message');
                                            }}
                                        />

                                        <InputError
                                            message={errors.message}
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="mt-4 text-right sm:mt-5 md:mt-6 lg:mt-8 xl:mt-10">
                                        <button
                                            type="submit"
                                            className="ms-auto flex items-center justify-center whitespace-nowrap rounded-sm bg-blue-400 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-blue-300 sm:text-lg md:rounded-xl md:px-5 md:py-3 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                                            disabled={processing}
                                        >
                                            Send Message
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
