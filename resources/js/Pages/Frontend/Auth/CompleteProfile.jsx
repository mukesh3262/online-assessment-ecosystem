import PrimaryButton from '@/Components/Frontend/Buttons/PrimaryButton';
import InputError from '@/Components/Frontend/Form/InputError';
import InputLabel from '@/Components/Frontend/Form/InputLabel';
import TextInput from '@/Components/Frontend/Form/TextInput';
import GuestLayout from '@/Layouts/Frontend/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Select from 'react-select';

export default function CompleteProfile({ assessmentClasses }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        grade_or_class: '',
        school_or_institude: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('complete-profile'));
    };

    const [selectedGradeClass, setSelectedGradeClass] = useState('');

    const handleChange = (selectedOption) => {
        setSelectedGradeClass(selectedOption);
        setData('grade_or_class', selectedOption ? selectedOption.value : '');
    };

    return (
        <GuestLayout>
            <Head title="Register" />

            <div className="step-2">
                <div className="text-center">
                    <h1 className="text-xl font-bold text-gray-500 sm:text-3xl md:text-4xl">
                        Tell Us About You
                    </h1>
                    <p className="mt-1 text-[15px] font-normal text-gray-300 md:mt-1.5 md:text-base">
                        Share a few more details to complete your registration.
                    </p>
                </div>
                <form onSubmit={submit} className="mt-5 md:mt-10">
                    <div className="cmn-slct-dropdwon">
                        <InputLabel htmlFor="Grade/Class" value="Grade/Class" />

                        <Select
                            defaultValue={{
                                label: 'Select your current grade/class',
                                value: '',
                            }}
                            name="grade_or_class"
                            value={selectedGradeClass}
                            options={assessmentClasses}
                            isClearable={true}
                            placeholder="Select your current grade/class"
                            noOptionsMessage={() => 'No grade/class Found'}
                            onChange={handleChange}
                            classNamePrefix="cmn-slect"
                        />

                        <InputError
                            message={errors.grade_or_class}
                            className="mt-2"
                        />
                    </div>
                    <div className="mt-4">
                        <InputLabel
                            htmlFor="School/Institution Name"
                            value="School/Institution Name"
                        />

                        <TextInput
                            id="school_or_institude"
                            name="school_or_institude"
                            value={data.school_or_institude}
                            className="mt-1 block w-full"
                            autoComplete="school_or_institude"
                            isFocused={true}
                            onChange={(e) =>
                                setData('school_or_institude', e.target.value)
                            }
                            placeholder="Enter your school/institution name"
                        />

                        <InputError
                            message={errors.school_or_institude}
                            className="mt-2"
                        />
                    </div>

                    <div>
                        <PrimaryButton
                            className="mt-5 h-[44px] w-full justify-center rounded-lg !bg-blue-400 hover:!bg-[#46368B] md:mt-10 md:h-[56px] md:rounded-xl"
                            disabled={processing}
                        >
                            Continue
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </GuestLayout>
    );
}
