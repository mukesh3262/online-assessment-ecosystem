import Breadcrumb from '@/Components/Frontend/Breadcrumb/Breadcrumb';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import Lottie from 'lottie-react';
import { useEffect, useState } from 'react';
import successAnimation from '../../../../images/success_lottie.json';

export default function Submitted({ exam, currentPageType, result }) {
    const breadcrumbItems = [
        {
            label: `${currentPageType.charAt(0).toUpperCase()}${currentPageType.slice(1)} Exam`,
            href: route('exams.index', { type: currentPageType }),
        },
        { label: exam?.name },
    ];

    useEffect(() => {
        const handlePopState = (event) => {
            // Push user forward in history again to block back navigation
            window.history.pushState(null, '', window.location.href);
        };

        // Push a new state on mount
        window.history.pushState(null, '', window.location.href);
        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, []);
    // Initialize state with the desired percentage
    const [percentage, setPercentage] = useState(
        result?.answered_percentage || 0,
    );

    // Define the dynamic gradient
    const gradient = `conic-gradient(#392a6f 0% ${percentage}%, #e6e6e6 ${percentage}% 100%)`;

    return (
        <AuthenticatedLayout>
            <Breadcrumb items={breadcrumbItems} className="mb-5 lg:mb-6" />
            <div className="custom-container">
                <div className="mb-6 mt-6 md:mb-10">
                    <div className="mx-auto w-full lg:w-8/12">
                        <div className="rounded-xl bg-green-100 px-4 py-5 text-center md:rounded-2xl md:py-6">
                            <Lottie
                                animationData={successAnimation}
                                loop
                                autoplay
                                className="mx-auto mb-3.5 h-[45px] w-[45px] md:h-[80px] md:w-[80px]"
                            />
                            <h5 className="text-lg font-bold text-gray-500 sm:text-2xl md:text-[28px] md:leading-[33px]">
                                Exam Completed!
                            </h5>
                            <p className="mt-1.5 text-base font-normal text-gray-400 mobile:mb-1.5 mobile:mt-1 mobile:text-[15px]">
                                You have successfully completed the exam. Now,
                                review your performance and identify areas for
                                improvement. Thank you for your time and effort.
                            </p>
                            <span className="mt-[2px] block text-base font-semibold text-gray-500 mobile:text-[15px]">
                                We appreciate your dedication and wish you the
                                very best for your exam result!
                            </span>
                        </div>
                        <div className="mt-5 md:mt-6">
                            <div className="rounded-lg border border-gray-50 bg-FBFAFF p-4 sm:rounded-xl md:rounded-2xl">
                                <div className="mb-5 md:mb-6">
                                    <div className="flex flex-nowrap items-center gap-4 sm:gap-5 md:gap-6 mobile:flex-wrap">
                                        <div className="w-full">
                                            <div className="mb-2 text-lg font-bold text-gray-500 sm:text-xl md:text-2xl">
                                                {exam?.name}
                                            </div>
                                            <div className="sm:w-11/12 md:w-10/12 lg:w-10/12 xl:w-8/12 mobile:w-full">
                                                <div>
                                                    <div className="grid min-h-7 grid-cols-2 items-center gap-3 lg:min-h-9">
                                                        <div className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                            Type
                                                        </div>
                                                        <div className="text-end text-[15px] font-normal text-gray-500 sm:text-base">
                                                            {exam?.type.label}
                                                        </div>
                                                    </div>
                                                    <div className="grid min-h-7 grid-cols-2 items-center gap-3 lg:min-h-9">
                                                        <div className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                            Date
                                                        </div>
                                                        <div className="text-end text-[15px] font-normal text-gray-500 sm:text-base">
                                                            {exam?.start_date}
                                                        </div>
                                                    </div>
                                                    <div className="grid min-h-7 grid-cols-2 items-center gap-3 lg:min-h-9">
                                                        <div className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                            Exam Timing
                                                        </div>
                                                        <div className="text-end text-[15px] font-normal text-gray-500 sm:text-base">
                                                            {exam?.exam_time}
                                                        </div>
                                                    </div>
                                                    <div className="grid min-h-7 grid-cols-2 items-center gap-3 lg:min-h-9">
                                                        <div className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                            Duration
                                                        </div>
                                                        <div className="text-end text-[15px] font-normal text-gray-500 sm:text-base">
                                                            {exam?.duration}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="sm:max-w-[182px] mobile:w-full">
                                            <div
                                                className="progress-circle"
                                                style={{
                                                    background: gradient,
                                                }}
                                            >
                                                <div className="progress-text">
                                                    <p className="text-xl font-bold text-gray-500 sm:text-[22px] md:text-2xl lg:text-[28px]">
                                                        {
                                                            result?.answered_percentage
                                                        }
                                                        %
                                                    </p>
                                                    <span className="block text-[15px] font-normal text-gray-400 sm:text-base">
                                                        Answered
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="rounded-md bg-white p-4 sm:rounded-lg md:rounded-xl lg:rounded-2xl">
                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                        <div className="">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 sm:h-10 sm:w-10 md:h-12 md:w-12">
                                                    <span className="icon-help-circle-1 custom-icon text-xl text-blue-400 md:text-2xl"></span>
                                                </div>
                                                <div>
                                                    <p className="text-base text-gray-500 md:text-lg">
                                                        {result?.questions}
                                                    </p>
                                                    <span className="block text-[15px] font-normal text-gray-400 md:text-base">
                                                        Total Questions
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 sm:h-10 sm:w-10 md:h-12 md:w-12">
                                                    <span className="icon-document-validation custom-icon text-xl text-blue-400 md:text-2xl"></span>
                                                </div>
                                                <div>
                                                    <p className="text-base text-gray-500 md:text-lg">
                                                        {result?.answered}
                                                    </p>
                                                    <span className="block text-[15px] font-normal text-gray-400 md:text-base">
                                                        Total Answered
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 sm:h-10 sm:w-10 md:h-12 md:w-12">
                                                    <span className="icon-document-wrong custom-icon text-xl text-blue-400 md:text-2xl"></span>
                                                </div>
                                                <div>
                                                    <p className="text-base text-gray-500 md:text-lg">
                                                        {result?.not_answered}
                                                    </p>
                                                    <span className="block text-[15px] font-normal text-gray-400 md:text-base">
                                                        Not Answered
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 sm:h-10 sm:w-10 md:h-12 md:w-12">
                                                    <span className="icon-flag-03 custom-icon text-xl text-blue-400 md:text-2xl"></span>
                                                </div>
                                                <div>
                                                    <p className="text-base text-gray-500 md:text-lg">
                                                        {
                                                            result?.marked_for_review
                                                        }
                                                    </p>
                                                    <span className="block text-[15px] font-normal text-gray-400 md:text-base">
                                                        Marked for Review Later
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
