import Pagination from '@/Components/Admin/CustomTable/Pagination';
import { Link } from 'react-router-dom';
import Select from 'react-select';
import ExamCard from './ExamCard';

export default function ExamSection({
    selectedStatus,
    examStatus,
    handleStatusChange,
    examsList,
    removeExam,
    paginationData,
    fetchExams,
}) {
    return (
        <div className="pt-5">
            <div className="mb-5 flex items-center justify-between">
                <h5 className="text-lg font-semibold dark:text-white-light">
                    Exams
                </h5>
                <Select
                    id="exam_status"
                    defaultValue={selectedStatus}
                    value={selectedStatus}
                    options={examStatus}
                    placeholder={'Select Exam Status'}
                    onChange={handleStatusChange}
                    noOptionsMessage={() => 'No Exam Type Found'}
                    isSearchable={false}
                />
            </div>

            <div>
                <div className="flex flex-wrap items-start gap-[15px] lg:mb-10 lg:flex-nowrap lg:gap-[24px]">
                    <div className="lg:w-12/12 w-full">
                        {examsList?.length > 0 ? (
                            <>
                                <div className="grid gap-[20px] sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 mobile:grid-cols-1">
                                    {examsList.map((exam, index) => (
                                        <Link
                                            key={index}
                                            href={route(
                                                'admin.exams.show',
                                                exam?.id,
                                            )}
                                            className="edit block"
                                        >
                                            <ExamCard
                                                {...exam}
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
                                            Showing {paginationData?.from} to{' '}
                                            {paginationData?.to} of{' '}
                                            {paginationData?.total}
                                        </div>
                                    </div>
                                    <div className="lg:7/12 w-full">
                                        <Pagination
                                            pagination={paginationData}
                                            offset={paginationData.per_page}
                                            handlePageChange={fetchExams}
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
    );
}
