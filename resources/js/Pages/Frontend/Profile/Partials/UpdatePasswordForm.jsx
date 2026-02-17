import InputError from '@/Components/Frontend/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import { Transition } from '@headlessui/react';
import { useForm } from '@inertiajs/react';
import { useRef, useState } from 'react';

export default function UpdatePasswordForm({ className = '' }) {
    const passwordInput = useRef();
    const currentPasswordInput = useRef();

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const updatePassword = (e) => {
        e.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (errors) => {
                if (errors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current.focus();
                }

                if (errors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current.focus();
                }
            },
        });
    };

    return (
        <form onSubmit={updatePassword} className="mt-6 space-y-6">
            <div className="">
                <div className="space-y-2 md:space-y-3 lg:space-y-4">
                    <div className="">
                        <InputLabel
                            htmlFor="current_password"
                            value="Current Password"
                        />
                        <div className="relative">
                            <TextInput
                                id="current_password"
                                ref={currentPasswordInput}
                                value={data.current_password}
                                onChange={(e) =>
                                    setData('current_password', e.target.value)
                                }
                                type={showCurrentPassword ? 'text' : 'password'}
                                className="mt-1 block w-full pe-8 md:pe-10"
                                autoComplete="current-password"
                                placeholder="Enter Current Passwrod"
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 mr-3 border-none bg-transparent"
                                onClick={() =>
                                    setShowCurrentPassword(!showCurrentPassword)
                                }
                            >
                                <span
                                    className={`custom-icon text-base text-gray-300 md:text-xl lg:text-2xl ${showCurrentPassword ? 'icon-view' : 'icon-view-off'}`}
                                ></span>
                            </button>
                        </div>

                        <InputError
                            message={errors.current_password}
                            className="mt-2"
                        />
                    </div>

                    <div className="">
                        <InputLabel htmlFor="password" value="New Password" />
                        <div className="relative">
                            <TextInput
                                id="password"
                                ref={passwordInput}
                                value={data.password}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                type={showNewPassword ? 'text' : 'password'}
                                className="mt-1 block w-full pe-8 md:pe-10"
                                autoComplete="new-password"
                                placeholder="New Password"
                            />
                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 mr-3 border-none bg-transparent"
                                onClick={() =>
                                    setShowNewPassword(!showNewPassword)
                                }
                            >
                                <span
                                    className={`custom-icon text-base text-gray-300 md:text-xl lg:text-2xl ${showNewPassword ? 'icon-view' : 'icon-view-off'}`}
                                ></span>
                            </button>
                        </div>

                        <InputError
                            message={errors.password}
                            className="mt-2"
                        />
                    </div>

                    <div className="">
                        <InputLabel
                            htmlFor="password_confirmation"
                            value="Confirm New Password"
                        />

                        <div className="relative">
                            <TextInput
                                id="password_confirmation"
                                value={data.password_confirmation}
                                onChange={(e) =>
                                    setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                type={showConfirmPassword ? 'text' : 'password'}
                                className="mt-1 block w-full pe-8 md:pe-10"
                                autoComplete="new-password"
                                placeholder="Re-enter New Password"
                            />

                            <button
                                type="button"
                                className="absolute inset-y-0 right-0 mr-3 border-none bg-transparent"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                            >
                                <span
                                    className={`custom-icon text-base text-gray-300 md:text-xl lg:text-2xl ${showConfirmPassword ? 'icon-view' : 'icon-view-off'}`}
                                ></span>
                            </button>
                        </div>

                        <InputError
                            message={errors.password_confirmation}
                            className="mt-2"
                        />
                    </div>
                </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-[12px] sm:mt-6 md:mt-8 lg:mt-10 lg:gap-[16px]">
                <button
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
                    Update Passord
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
