import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformation from './Partials/UpdateProfileInformationForm';

export default function Edit({ countries, assessmentClasses }) {
    const [activeTab, setActiveTab] = useState('personal');

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Profile
                </h2>
            }
        >
            <Head title="Profile" />
            <div>
                <div className="custom-container">
                    <div className="mx-auto lg:w-8/12">
                        <div className="pageheading my-4 md:my-5 lg:my-6">
                            <h1 className="text-xl font-bold text-gray-500 md:text-2xl">
                                My Profile
                            </h1>
                        </div>
                        <div className="mb-5 rounded-lg bg-white p-4 shadow-custom2 sm:mb-7 sm:rounded-xl sm:p-5 md:mb-8 lg:mb-10 lg:rounded-2xl lg:p-6">
                            <div className="mb-5 mt-0 flex flex-wrap space-x-1 border-b border-gray-50 md:mb-8 lg:mb-10">
                                <button
                                    className={`${activeTab === 'personal' ? '!border-blue-400 !bg-primary-extra-light !text-blue-400 !outline-none' : ''} -mb-[1px] block rounded-t-lg border-b border-transparent bg-transparent px-4 py-1.5 text-sm font-medium text-gray-400 sm:py-2 md:py-3`}
                                    onClick={() => setActiveTab('personal')}
                                >
                                    Personal Information
                                </button>
                                <button
                                    className={`${activeTab === 'security' ? '!border-blue-400 !bg-primary-extra-light !text-blue-400 !outline-none' : ''} -mb-[1px] block rounded-t-lg border-b border-transparent bg-transparent px-4 py-1.5 text-sm font-medium text-gray-400 sm:py-2 md:py-3`}
                                    onClick={() => setActiveTab('security')}
                                >
                                    Security
                                </button>
                            </div>

                            {activeTab === 'personal' ? (
                                <UpdateProfileInformation
                                    countries={countries}
                                    assessmentClasses={assessmentClasses}
                                />
                            ) : (
                                <UpdatePasswordForm />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
