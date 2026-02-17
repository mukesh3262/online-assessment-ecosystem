import PrimaryButton from '@/Components/Frontend/Buttons/PrimaryButton';
import Checkbox from '@/Components/Frontend/Form/Checkbox';
import InputError from '@/Components/Frontend/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import GuestLayout from '@/Layouts/Frontend/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Select from 'react-select';

export default function Register({ countries }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        first_name: '',
        last_name: '',
        isd_code: '',
        mobile: '',
        email: '',
        password: '',
        password_confirmation: '',
        remember: false,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const register = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    const [selectedIsdCode, setSelectedIsdCode] = useState(null);

    useEffect(() => {
        // Find the country object with ISD code +1 and set it as default
        const defaultCode = countries.find(
            (country) => country.value === '+1',
        ) || { label: 'Std code', value: '' };
        setSelectedIsdCode(defaultCode);
        setData('isd_code', defaultCode ? defaultCode.value : '');
    }, [countries]);

    const handleCountryChange = (selectedOption) => {
        setSelectedIsdCode(selectedOption);
        setData('isd_code', selectedOption ? selectedOption.value : '');
    };

    const handleMobileChange = (e) => {
        const rawNumber = e.target.value.replace(/[^0-9]/g, ''); // Keep only numbers
        setData('mobile', rawNumber);
    };

    return (
        <GuestLayout>
            <Head title="Register" />

            <div className="step-1">
                <div className="mb-5 text-center md:mb-10">
                    <h1 className="text-xl font-bold text-gray-500 sm:text-3xl md:text-4xl">
                        Create Account
                    </h1>
                    <p className="mt-1 text-[15px] font-normal text-gray-300 md:mt-1.5 md:text-base">
                        Signup and access 5K+ assessments for free.
                    </p>
                </div>
                <form onSubmit={register}>
                    <div className="mb-4 grid grid-cols-1 gap-[10px] md:grid-cols-2 md:gap-[16px]">
                        <div>
                            <InputLabel
                                htmlFor="First Name"
                                value="First Name"
                            />

                            <TextInput
                                id="first_name"
                                name="first_name"
                                value={data.first_name}
                                className="mt-1 block w-full"
                                autoComplete="first_name"
                                isFocused={true}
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
                        <div>
                            <InputLabel htmlFor="Last Name" value="Last Name" />

                            <TextInput
                                id="last_name"
                                name="last_name"
                                value={data.last_name}
                                className="mt-1 block w-full"
                                autoComplete="last_name"
                                isFocused={true}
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
                    </div>

                    <div className="mt-4">
                        <InputLabel htmlFor="mobile" value="Phone number" />
                        <div className="flex items-center gap-2">
                            <div className="cmn-slct-dropdwon w-[110px]">
                                <Select
                                    defaultValue={{
                                        label: 'Std code',
                                        value: '',
                                    }}
                                    name="isd_code"
                                    value={selectedIsdCode}
                                    options={countries}
                                    isClearable={true}
                                    placeholder="Std code"
                                    onChange={handleCountryChange}
                                    classNamePrefix="cmn-slect"
                                />
                            </div>
                            <div className="relative flex h-[42px] w-full items-center rounded-md border border-gray-50 bg-white px-3 md:h-[48px] md:!rounded-xl">
                                <span className="whitespace-nowrap px-2 text-sm text-gray-500">
                                    {selectedIsdCode?.isd_code}
                                </span>
                                <TextInput
                                    id="mobile"
                                    name="mobile"
                                    value={data.mobile}
                                    className="mt-1 block !h-[40px] w-full border-none pe-12 md:pe-10"
                                    autoComplete="mobile"
                                    isFocused={true}
                                    onChange={handleMobileChange}
                                    placeholder="Enter mobile number"
                                />
                                {/* <button
                                type="button"
                                    className="absolute inset-y-0 right-0 mr-3 border-none bg-transparent"
                                >
                                    <span className="custom-icon text-base md:text-xl icon-view"></span>
                                </button> */}
                            </div>
                        </div>

                        <InputError message={errors.mobile} className="mt-2" />
                    </div>

                    <div className="mt-4">
                        <InputLabel htmlFor="email" value="Email" />

                        <TextInput
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            className="mt-1 block w-full"
                            autoComplete="username"
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="Enter your email"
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
                                autoComplete="password"
                                isFocused={true}
                                onChange={(e) =>
                                    setData('password', e.target.value)
                                }
                                placeholder="Enter your password"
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

                        <InputError
                            message={errors.password}
                            className="mt-2"
                        />
                    </div>

                    <div className="mt-4">
                        <InputLabel
                            htmlFor="password"
                            value="Confirm Password"
                        />

                        <div className="relative">
                            <TextInput
                                id="password_confirmation"
                                type={showConfirmPassword ? 'text' : 'password'}
                                name="password_confirmation"
                                value={data.password_confirmation}
                                className="mt-1 block w-full"
                                autoComplete="new-password"
                                onChange={(e) =>
                                    setData(
                                        'password_confirmation',
                                        e.target.value,
                                    )
                                }
                                placeholder="Re-enter Password"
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

                    <div className="mt-4 flex flex-wrap justify-center sm:justify-between">
                        <label className="mb-0 flex w-full cursor-pointer items-center justify-center sm:w-auto sm:justify-start">
                            <Checkbox
                                name="remember"
                                checked={data.remember}
                                className="form-checkbox"
                                onChange={(e) =>
                                    setData('remember', e.target.checked)
                                }
                                required
                            />
                            <span className="ms-2 text-base text-gray-600 dark:text-gray-400">
                                I agree to{' '}
                                <Link className="text-blue-400">
                                    Terms & Conditions
                                </Link>{' '}
                                &{' '}
                                <Link className="text-blue-400">
                                    Privacy Policy
                                </Link>
                            </span>
                        </label>
                    </div>

                    <div>
                        <PrimaryButton
                            className="mt-5 h-[44px] w-full justify-center rounded-lg !bg-blue-400 hover:!bg-[#46368B] md:mt-10 md:h-[56px] md:rounded-xl"
                            disabled={processing}
                        >
                            Register
                        </PrimaryButton>
                        <p className="mt-3 text-center text-sm font-normal text-gray-400 sm:text-base md:mt-4">
                            Already have an account?
                            <Link
                                href={route('login')}
                                className="ms-1 font-medium text-blue-400 no-underline hover:text-gray-900"
                            >
                                Login
                            </Link>
                        </p>
                    </div>
                </form>
            </div>
        </GuestLayout>
    );
}
