import PrimaryButton from '@/Components/Frontend/Buttons/PrimaryButton';
import InputError from '@/Components/Frontend/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import GuestLayout from '@/Layouts/Frontend/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();

        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Reset Password" />

            <div className="text-center">
                <h1 className="text-xl font-bold text-gray-500 sm:text-3xl md:text-4xl">
                    Reset Password
                </h1>
                <p className="mt-1 text-[15px] font-normal text-gray-300 md:mt-1.5 md:text-base">
                    We'll send a reset password link. Create unique password.
                </p>
            </div>

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        disabled
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />

                    <div className="relative">
                        <TextInput
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            className="mt-1 block w-full"
                            autoComplete="new-password"
                            isFocused={true}
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                        />
                        <button
                            type="button"
                            className="absolute inset-y-0 right-0 mr-3 border-none bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            <span
                                className={`custom-icon text-base md:text-xl ${showPassword ? 'icon-view' : 'icon-view-off'}`}
                            ></span>
                        </button>
                    </div>

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                    />

                    <div className="relative">
                        <TextInput
                            type={showConfirmPassword ? 'text' : 'password'}
                            id="password_confirmation"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            className="mt-1 block w-full"
                            autoComplete="new-password"
                            onChange={(e) =>
                                setData('password_confirmation', e.target.value)
                            }
                        />
                        <button
                            type="button"
                            className="absolute inset-y-0 right-0 mr-3 border-none bg-transparent"
                            onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                            }
                        >
                            <span
                                className={`custom-icon text-base md:text-xl ${showConfirmPassword ? 'icon-view' : 'icon-view-off'}`}
                            ></span>
                        </button>
                    </div>

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <PrimaryButton
                    className="mt-5 h-[44px] w-full justify-center rounded-lg !bg-blue-400 hover:!bg-[#46368B] md:mt-10 md:h-[56px] md:rounded-xl"
                    disabled={processing}
                >
                    Reset Password
                </PrimaryButton>
            </form>
        </GuestLayout>
    );
}
