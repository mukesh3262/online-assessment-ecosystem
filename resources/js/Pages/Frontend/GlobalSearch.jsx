import UpcomingCard from '@/Components/Frontend/home/UpcomingCard';
import Pagination from '@/Components/Frontend/Pagination/Pagination';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function View({ search, exams, pagination }) {
    const { auth } = usePage().props;
    const userId = auth.user?.uuid;

    const [examsList, setExamsList] = useState(exams?.data || []); // Track exams list

    const fetchExams = (page = 1) => {
        router.post(
            route('global-search'),
            { page, search },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleExamClick = (item) => {
        if (userId) {
            const key = `recentExams_${userId}`;
            const recentExams = JSON.parse(localStorage.getItem(key) || '[]');
            const updatedExams = [
                item,
                ...recentExams.filter((exam) => exam.id !== item.id),
            ].slice(0, 5);
            localStorage.setItem(key, JSON.stringify(updatedExams));
        }
        router.visit(
            route('exams.details', { type: item?.route_type, exam: item?.id }),
        );
    };

    useEffect(() => {
        setExamsList(exams?.data || []); // Sync exams list when props change
    }, [exams]);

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
                    <div className="pageheading my-4 md:my-5 lg:my-6">
                        <h1 className="text-xl font-bold text-gray-500 md:text-2xl">
                            Search Result for "{search}"
                        </h1>
                    </div>
                    <div>
                        {examsList?.length > 0 ? (
                            <>
                                <div className="grid gap-[20px] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 lg:gap-[24px] xl:grid-cols-4 mobile:grid-cols-1">
                                    {examsList.map((exam, index) => (
                                        <div
                                            key={index}
                                            onClick={() =>
                                                handleExamClick(exam)
                                            }
                                            className="block cursor-pointer"
                                        >
                                            <UpcomingCard
                                                {...exam}
                                                currentPageType={
                                                    exam?.route_type
                                                }
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-5 flex flex-wrap items-center gap-[15px] lg:mb-10 lg:mt-6 lg:flex-nowrap lg:gap-[24px]">
                                    <div className="lg:5/12 w-full">
                                        <div className="font-regular text-center text-base text-gray-300 lg:text-start mobile:text-[15px]">
                                            Showing {pagination.from} to{' '}
                                            {pagination.to} of{' '}
                                            {pagination.total}
                                        </div>
                                    </div>
                                    <div className="lg:7/12 w-full">
                                        <Pagination
                                            pagination={pagination}
                                            onPageChange={fetchExams}
                                        />
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex h-[300px] items-center justify-center text-lg font-medium text-gray-400">
                                No Records Available
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
