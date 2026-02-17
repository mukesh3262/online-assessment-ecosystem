import PrimaryButton from '@/Components/Frontend/Buttons/PrimaryButton';
import InputError from '@/Components/Frontend/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import GuestLayout from '@/Layouts/Frontend/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ChangePassword({ message }) {
    const { data, setData, put, processing, errors, reset } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        put(route('password.change.update'), {
            onFinish: () =>
                reset('current_password', 'password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Change Password" />

            <div className="mb-6">
                <h2 className="mb-2 text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Change Your Password
                </h2>
                {message && (
                    <div className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/50 dark:text-red-400">
                        {message}
                    </div>
                )}
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    For security reasons, you must change your temporary
                    password before continuing.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-6">
                <div>
                    <InputLabel
                        htmlFor="current_password"
                        value="Current Password"
                        required
                    />
                    <TextInput
                        id="current_password"
                        type="password"
                        name="current_password"
                        value={data.current_password}
                        className="mt-1 block w-full"
                        placeholder="Enter your current password"
                        isFocused={true}
                        onChange={(e) =>
                            setData('current_password', e.target.value)
                        }
                    />
                    <InputError
                        message={errors.current_password}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel
                        htmlFor="password"
                        value="New Password"
                        required
                    />
                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        placeholder="Enter your new password"
                        onChange={(e) => setData('password', e.target.value)}
                    />
                    <InputError message={errors.password} className="mt-2" />
                    <p className="mt-1 text-sm text-gray-500">
                        Password must be at least 8 characters long.
                    </p>
                </div>

                <div>
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm New Password"
                        required
                    />
                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        placeholder="Confirm your new password"
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                    />
                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <div className="flex items-center justify-end">
                    <PrimaryButton
                        className="w-full sm:w-auto"
                        disabled={processing}
                    >
                        {processing
                            ? 'Changing Password...'
                            : 'Change Password'}
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
