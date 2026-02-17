import PrimaryButton from '@/Components/Frontend/Buttons/PrimaryButton';
import Checkbox from '@/Components/Frontend/Form/Checkbox';
import InputError from '@/Components/Frontend/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import GuestLayout from '@/Layouts/Frontend/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Login({ status, canResetPassword }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Log in" />

            {status && (
                <div className="mb-4 text-sm font-medium text-green-600">
                    {status}
                </div>
            )}

            <div className="text-center">
                <h1 className="text-xl font-bold text-gray-500 sm:text-3xl md:text-4xl">
                    Welcome Back
                </h1>
                <p className="mt-1 text-[15px] font-normal text-gray-300 md:mt-1.5 md:text-base">
                    Nice to see you! Please log in with your account.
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
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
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
                            className="mt-1 block w-full pe-8 md:pe-10"
                            autoComplete="current-password"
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

                <div className="mt-4 flex flex-wrap justify-center sm:justify-between">
                    <label className="mb-0 flex w-full cursor-pointer items-center justify-center sm:w-auto sm:justify-start">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            className="form-checkbox"
                            onChange={(e) =>
                                setData('remember', e.target.checked)
                            }
                        />
                        <span className="ms-2 text-sm text-gray-600 dark:text-gray-400">
                            Remember me
                        </span>
                    </label>
                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="mt-3 w-full rounded-md text-center text-sm text-gray-400 no-underline hover:text-gray-900 sm:mt-0 sm:w-auto lg:text-start"
                        >
                            Forgot your password?
                        </Link>
                    )}
                </div>

                <div>
                    <PrimaryButton
                        className="mt-5 h-[44px] w-full justify-center rounded-lg !bg-blue-400 hover:!bg-[#46368B] md:mt-10 md:h-[56px] md:rounded-xl"
                        disabled={processing}
                    >
                        Login
                    </PrimaryButton>
                    <p className="mt-3 text-center text-sm font-normal text-gray-400 sm:text-base md:mt-4">
                        Don’t have an account ?
                        <Link
                            href={route('register')}
                            className="ms-1 font-medium text-blue-400 no-underline hover:text-gray-900"
                        >
                            Register Now
                        </Link>
                    </p>
                </div>
            </form>
        </GuestLayout>
    );
}
