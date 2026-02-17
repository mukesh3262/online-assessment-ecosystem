import PrimaryButton from '@/Components/Frontend/Buttons/PrimaryButton';
import InputError from '@/Components/Frontend/Form/InputError';
import GuestLayout from '@/Layouts/Frontend/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { OtpInput } from 'reactjs-otp-input';

export default function VerifyEmail({ auth, status }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: auth?.user.email || '',
        otp: '',
    });

    const [timer, setTimer] = useState(60); // Set initial time to 55s
    const [resendDisabled, setResendDisabled] = useState(true);

    useEffect(() => {
        if (timer > 0) {
            const countdown = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
            return () => clearInterval(countdown);
        } else {
            setResendDisabled(false); // Enable the resend button when timer reaches 0
        }
    }, [timer]);

    const submit = (e) => {
        e.preventDefault();
        post(route('verify-otp'));
    };

    const handleChange = (selectedOption) => {
        setData('otp', selectedOption);
    };

    const logout = () => {
        post(route('logout'));
    };

    const resendOtp = () => {
        setResendDisabled(true); // Disable the button
        setTimer(60); // Reset timer
        post(route('resend-otp'));
    };

    return (
        <GuestLayout>
            <Head title="Email Verification" />

            <div className="text-center">
                <h1 className="text-xl font-bold text-gray-500 sm:text-3xl md:text-4xl">
                    You ‘ve Got Email
                </h1>
                <p className="mt-1 text-[15px] font-normal text-gray-300 md:mt-1.5 md:text-base">
                    Please enter 4-digit code we have sent to{' '}
                    {auth?.user?.email}
                </p>
            </div>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-green-600 dark:text-green-400">
                    {status}
                </div>
            )}

            <form onSubmit={submit}>
                <OtpInput
                    name="otp"
                    value={data.otp}
                    onChange={handleChange}
                    numInputs={4}
                    className="verify-otplist"
                    containerStyle="justify-center gap-[6px]"
                />

                <InputError message={errors.otp} className="mt-2 text-center" />

                <p className="mt-3 text-center text-sm font-normal text-gray-400 sm:text-base md:mt-4">
                    Didn't receive the code?
                    {resendDisabled ? (
                        <span className="ms-1 font-medium text-gray-400">
                            Resend in {timer}s
                        </span>
                    ) : (
                        <button
                            type="button"
                            onClick={resendOtp}
                            className="ms-1 font-medium text-blue-400 hover:text-gray-900"
                        >
                            Resend OTP
                        </button>
                    )}
                </p>

                <div>
                    <PrimaryButton
                        className="mt-5 h-[44px] w-full justify-center rounded-lg !bg-blue-400 hover:!bg-[#46368B] md:mt-10 md:h-[56px] md:rounded-xl"
                        disabled={processing}
                    >
                        Verify
                    </PrimaryButton>
                    <p className="mt-3 text-center text-sm font-normal text-gray-400 sm:text-base md:mt-4">
                        <button
                            type="button"
                            className="ms-1 font-medium text-blue-400 no-underline hover:text-gray-900"
                            onClick={() => logout()}
                        >
                            Log Out
                        </button>
                    </p>
                </div>
            </form>
        </GuestLayout>
    );
}
