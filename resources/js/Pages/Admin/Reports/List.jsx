import Breadcrumb from '@/Components/Admin/Breadcrumb';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import Exam from './Partials/Exam';
import Student from './Partials/Student';

export default function ReportList({
    auth,
    exams,
    students,
    examPagination,
    studentPagination,
    filterOptions,
    examsCount,
    examScore,
    attendeesCount,
    success,
    error,
    uuid,
}) {
    const [activeTab, setActiveTab] = useState('students'); // 'students' or 'exams'

    const handleTabChange = (tab) => {
        setActiveTab(tab);
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Reports" />

            <Breadcrumb breadcrumbs={[{ label: 'Reports & Analytics' }]} />

            <div className="pt-5">
                <div className="mb-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Total No. of Completed Exams */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-[#000000]">
                            <FontAwesomeIcon
                                icon="fa-solid fa-circle-check"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-[#000000]">
                            {examsCount}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Total No. of Completed Exams
                        </h5>
                    </div>

                    {/* Average Exam Scores */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-[#000000]">
                            <FontAwesomeIcon
                                icon="fa-solid fa-check-to-slot"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-[#000000]">
                            {examScore}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Average Exam Scores
                        </h5>
                    </div>

                    {/* Total Participants across all Exams */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-[#000000]">
                            <FontAwesomeIcon
                                icon="fa-solid fa-circle-user"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-[#000000]">
                            {attendeesCount}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Total Participants across all Exams
                        </h5>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex border-b border-gray-200 dark:border-gray-700">
                <button
                    className={`px-4 py-2 text-sm font-medium ${
                        activeTab === 'students'
                            ? 'border-b-2 border-blue-500 text-blue-500'
                            : 'text-gray-500'
                    }`}
                    onClick={() => handleTabChange('students')}
                >
                    Students
                </button>
                <button
                    className={`px-4 py-2 text-sm font-medium ${
                        activeTab === 'exams'
                            ? 'border-b-2 border-blue-500 text-blue-500'
                            : 'text-gray-500'
                    }`}
                    onClick={() => handleTabChange('exams')}
                >
                    Exams
                </button>
            </div>

            {activeTab === 'students' && (
                <Student
                    auth={auth}
                    students={students}
                    pagination={studentPagination}
                />
            )}

            {activeTab === 'exams' && (
                <Exam
                    auth={auth}
                    exams={exams}
                    pagination={examPagination}
                    filterOptions={filterOptions}
                />
            )}
        </AuthenticatedLayout>
    );
}
