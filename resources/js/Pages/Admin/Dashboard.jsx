import Breadcrumb from '@/Components/Admin/Breadcrumb';
import { errorAlert, successAlert } from '@/helpers/sweet-alert';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ExamSection from './Dashboard/ExamSection';
import RecentActivity from './Dashboard/RecentActivity';
import UserStats from './Dashboard/UserStats';

export default function Dashboard({
    auth,
    widgetData,
    exams,
    pagination,
    examStatus,
    userStats,
    dateFilter,
    success,
    error,
    uuid,
}) {
    const [examsList, setExamsList] = useState(exams?.data || []); // Track exams list
    const [paginationData, setPaginationData] = useState(pagination);
    const [selectedStatus, setSelectedStatus] = useState(
        examStatus?.[0] ?? null,
    );
    const [selectedDate, setSelectedDate] = useState(dateFilter?.[1] ?? null);
    const [recentRegistrations, setRecentRegistrations] = useState(null);
    const [filter, setFilter] = useState('today'); // Default filter

    const { data, setData, post, errors, processing } = useForm({
        exam_status: selectedStatus?.value ?? null,
        date_filter: selectedDate?.value ?? null,
    });

    const removeExam = (examId) => {
        setExamsList((prevExams) =>
            prevExams.filter((exam) => exam.id !== examId),
        );
    };

    useEffect(() => {
        setExamsList(exams?.data || []); // Sync exams list when props change
    }, [exams]);

    const fetchExams = async (page = 1) => {
        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                .getAttribute('content');
            const response = await fetch(route('admin.dashboard.exams'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    exam_status: data.exam_status,
                    page: page,
                }),
            });

            const result = await response.json();
            if (result.success) {
                successAlert(result.success, true);
                setExamsList(result.exams);
                setPaginationData(result.pagination);
            }
        } catch (error) {
            console.error('Error fetching exams:', error);
            errorAlert(
                error?.message || 'An error occurred while fetching exams.',
                true,
            );
        }
    };

    const handleStatusChange = (selected) => {
        setSelectedStatus(selected);
        setData('exam_status', selected?.value);
    };

    useEffect(() => {
        if (selectedStatus) {
            fetchExams();
        }
    }, [selectedStatus]);

    const handleDateChange = (selected) => {
        setSelectedDate(selected);
        setData('date_filter', selected?.value);
        fetchStats();
    };

    const fetchStats = async () => {
        try {
            const csrfToken = document
                .querySelector('meta[name="csrf-token"]')
                .getAttribute('content');
            const response = await fetch(route('admin.dashboard.user-stats'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    date_filter: data.date_filter,
                    filter: filter,
                }),
            });

            const result = await response.json();
            if (result.success) {
                setRecentRegistrations(result.recentRegistrations);
            }
        } catch (error) {
            errorAlert(
                error?.message || 'An error occurred while fetching exams.',
                true,
            );
        }
    };

    useEffect(() => {
        if (selectedDate) {
            fetchStats();
        }
    }, [selectedDate]); // Re-fetch data when the filter changes

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Dashboard" />

            <Breadcrumb breadcrumbs={[{ label: 'Dashboard' }]} />

            <div className="pt-5">
                <div className="mb-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Total Students */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-dark">
                            <FontAwesomeIcon
                                icon="fa-solid fa-circle-user"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-dark">
                            {widgetData?.totalStudents}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Total Students
                        </h5>
                    </div>

                    {/* Total No. of Scheduled Exams */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-dark">
                            <FontAwesomeIcon
                                icon="fa-solid fa-clock"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-dark">
                            {widgetData?.totalScheduledExams}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Total No. of Scheduled Exams
                        </h5>
                    </div>

                    {/* Total No. of Active Exams */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-dark">
                            <FontAwesomeIcon
                                icon="fa-solid fa-bell"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-dark">
                            {widgetData?.totalActiveExams}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Total No. of Active Exams
                        </h5>
                    </div>

                    {/* Total No. of Completed Exams */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-dark">
                            <FontAwesomeIcon
                                icon="fa-solid fa-circle-check"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-dark">
                            {widgetData?.totalCompletedExams}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Total No. of Completed Exams
                        </h5>
                    </div>

                    {/* Total Question Repositories */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-dark">
                            <FontAwesomeIcon
                                icon="fa-solid fa-bag-shopping"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-dark">
                            {widgetData?.totalQuestionRepositories}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Total Question Repositories
                        </h5>
                    </div>

                    {/* Total Incomplete Question Papers */}
                    <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                        <div className="mb-2 text-dark">
                            <FontAwesomeIcon
                                icon="fa-solid fa-file"
                                size="3x"
                            />
                        </div>
                        <div className="my-3 text-3xl font-bold text-dark">
                            {widgetData?.totalIncompleteQuestionPapers}
                        </div>
                        <h5 className="text-lg font-semibold text-[#515365]">
                            Total Incomplete Question Papers
                        </h5>
                    </div>
                </div>
            </div>

            {/* EXAM */}
            <ExamSection
                selectedStatus={selectedStatus}
                examStatus={examStatus}
                handleStatusChange={handleStatusChange}
                examsList={examsList}
                removeExam={removeExam}
                paginationData={paginationData}
                fetchExams={fetchExams}
            />

            {/* USER STATS */}
            <UserStats
                userStats={userStats}
                recentRegistrations={recentRegistrations}
                selectedDate={selectedDate}
                dateFilter={dateFilter}
                handleDateChange={handleDateChange}
            />

            <RecentActivity />
        </AuthenticatedLayout>
    );
}
