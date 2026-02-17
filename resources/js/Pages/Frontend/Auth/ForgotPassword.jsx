import PrimaryButton from '@/Components/Frontend/Buttons/PrimaryButton';
import InputError from '@/Components/Frontend/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import GuestLayout from '@/Layouts/Frontend/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import arrowleft from '../../../../images/arrowleft.svg';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Forgot Password" />

            <div className="text-center">
                <h1 className="text-xl font-bold text-gray-500 sm:text-3xl md:text-4xl">
                    Forgot Password
                </h1>
                <p className="mt-1 text-[15px] font-normal text-gray-300 md:mt-1.5 md:text-base">
                    We'll get you back in. Enter your email to reset password.
                </p>
            </div>

            {/* <div className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                Forgot your password? No problem. Just let us know your email
                address and we will email you a password reset link that will
                allow you to choose a new one.
            </div> */}

            {status && (
                <div className="mb-4 text-sm font-medium text-green-600 dark:text-green-400">
                    {status}
                </div>
            )}

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                        placeholder="Enter your email"
                    />
                </div>

                <InputError message={errors.email} className="mt-2" />

                <PrimaryButton
                    className="mt-5 h-[44px] w-full justify-center rounded-lg !bg-blue-400 hover:!bg-[#46368B] md:mt-10 md:h-[56px] md:rounded-xl"
                    disabled={processing}
                >
                    Send Reset Link
                </PrimaryButton>
                <p className="mt-3 flex items-center justify-center text-center text-sm font-normal text-gray-400 sm:text-base md:mt-4">
                    <img src={arrowleft} alt="arrowleft" />
                    <Link
                        href={route('login')}
                        className="ms-1 font-medium text-blue-400 no-underline hover:text-gray-900"
                    >
                        Back to Login
                    </Link>
                </p>
            </form>
        </GuestLayout>
    );
}
