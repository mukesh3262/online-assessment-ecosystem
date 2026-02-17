import ExamFilter from '@/Components/Frontend/Exam/Filter';
import UpcomingCard from '@/Components/Frontend/home/UpcomingCard';
import Pagination from '@/Components/Frontend/Pagination/Pagination';
import ExamAccessModal from '@/Components/Frontend/Modals/ExamAccessModal';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useState, useRef } from 'react';

export default function View({
    currentPageType,
    exams,
    filterOptions,
    pagination,
    showMyExamsOnly,
    isAuthenticated,
}) {
    const [filters, setFilters] = useState([]);
    const [sort, setSort] = useState([]);
    const [examsList, setExamsList] = useState(exams?.data || []); // Track exams list
    const [showMyExams, setShowMyExams] = useState(showMyExamsOnly);
    const [showAccessPopup, setShowAccessPopup] = useState(false);
    const [selectedExamName, setSelectedExamName] = useState('');

    const fetchExams = (page = 1) => {
        const requestData = {
            page,
            filters: filters || [],
            sort: sort || {},
        };
        
        // Only add show_my_exams if user is authenticated
        if (isAuthenticated) {
            requestData.show_my_exams = showMyExams ? 'true' : 'false';
        }
        
        try {
            router.visit(route('exams.index', { type: currentPageType }), {
                method: 'post',
                data: requestData,
                preserveState: true,
                preserveScroll: true,
                replace: true,
                only: ['exams', 'pagination'], // Only update exams and pagination data
                onSuccess: () => {
                    // Data has been updated via props
                },
                onError: (errors) => {
                    console.error('Error fetching exams:', errors);
                }
            });
        } catch (error) {
            console.error('Router error:', error);
        }
    };

    // Use ref to track initial mount
    const isInitialMount = useRef(true);

    // Fetch exams whenever filters change (but skip initial mount)
    useEffect(() => {
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return; // Skip fetch on initial mount since we already have data from server
        }
        fetchExams();
    }, [filters, sort, showMyExams]); // Runs fetchExams when filters update

    const handleFilterChange = (type, value) => {
        setFilters((prevFilters) => {
            let updatedFilters = Array.isArray(prevFilters)
                ? [...prevFilters]
                : [];

            const index = updatedFilters.findIndex(
                (filter) => filter.column === type,
            );

            if (index !== -1) {
                updatedFilters[index].value = Array.isArray(
                    updatedFilters[index].value,
                )
                    ? updatedFilters[index].value.includes(value)
                        ? updatedFilters[index].value.filter(
                              (item) => item !== value,
                          ) // Remove if exists
                        : [...updatedFilters[index].value, value] // Add if not exists
                    : value;
            } else {
                updatedFilters.push({
                    column: type,
                    value: Array.isArray(value) ? value : [value],
                });
            }

            return updatedFilters;
        });
    };

    const handleSortChange = (column, value) => {
        setSort({ [column]: value }); // Directly set an object instead of an array
    };

    const handleExamClick = (exam, e) => {
        // If user is participating, allow normal navigation
        if (exam.is_participating) {
            return; // Let the Link handle navigation
        }
        
        // If user is not participating (guest or non-enrolled), show popup
        e.preventDefault();
        setSelectedExamName(exam.name);
        setShowAccessPopup(true);
    };

    const handleParticipationFilterChange = (checked) => {
        setShowMyExams(checked);
    };

    const removeExam = (examId) => {
        setExamsList((prevExams) =>
            prevExams.filter((exam) => exam.id !== examId),
        );
    };

    useEffect(() => {
        setExamsList(exams?.data || []); // Sync exams list when props change
    }, [exams]);

    return (
        <>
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
                            {`${currentPageType.charAt(0).toUpperCase()}${currentPageType.slice(1)}`}{' '}
                            Exams
                        </h1>
                    </div>
                    <div>
                        <div className="mb-6 flex flex-wrap items-start gap-[15px] lg:mb-10 lg:flex-nowrap lg:gap-[24px]">
                            <div className="w-full lg:sticky lg:top-[100px] lg:w-3/12">
                                <ExamFilter
                                    filterOptions={filterOptions}
                                    onFilterChange={handleFilterChange}
                                    onSortChange={handleSortChange}
                                    isAuthenticated={isAuthenticated}
                                    showMyExams={showMyExams}
                                    onParticipationFilterChange={handleParticipationFilterChange}
                                />
                            </div>
                            <div className="w-full lg:w-9/12">
                                {examsList?.length > 0 ? (
                                    <>
                                        <div className="grid gap-[20px] sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 lg:gap-[24px] xl:grid-cols-3 mobile:grid-cols-1">
                                            {examsList.map((exam, index) => (
                                                <Link
                                                    key={index}
                                                    href={exam.is_participating ? route(
                                                        'exams.details',
                                                        {
                                                            type: currentPageType,
                                                            exam: exam.id,
                                                        },
                                                    ) : '#'}
                                                    className="block"
                                                    onClick={(e) => handleExamClick(exam, e)}
                                                >
                                                    <UpcomingCard
                                                        {...exam}
                                                        currentPageType={
                                                            currentPageType
                                                        }
                                                        onRemoveExam={() =>
                                                            removeExam(exam.id)
                                                        }
                                                    />
                                                </Link>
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
                                    // Centered "No exams available" message
                                    <div className="flex h-[300px] items-center justify-center text-lg font-medium text-gray-400">
                                        No exams available
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </AuthenticatedLayout>
        
        {/* Beautiful Access Modal for Non-Participants - Outside layout for proper z-index */}
        <ExamAccessModal
            isOpen={showAccessPopup}
            onClose={() => setShowAccessPopup(false)}
            isAuthenticated={isAuthenticated}
            examName={selectedExamName}
        />
        </>
    );
}
