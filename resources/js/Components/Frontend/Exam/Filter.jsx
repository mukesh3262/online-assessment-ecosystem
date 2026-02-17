import Checkbox from '@/Components/Frontend/Form/Checkbox';

export default function ExamFilter({
    filterOptions,
    onFilterChange,
    onSortChange,
    isAuthenticated = false,
    showMyExams = false,
    onParticipationFilterChange = () => {},
}) {
    return (
        <div className="grid grid-cols-1 gap-[20px] lg:gap-[24px]">
            {/* Participation Filter - Only for authenticated users */}
            {isAuthenticated && (
                <div className="rounded-2xl border-gray-50 bg-gray-25 px-3 py-3 md:px-4 md:py-4 lg:rounded-[20px] lg:py-5">
                    <div className='relative mb-4 pb-2 text-base font-semibold text-gray-500 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-[30px] after:bg-blue-400 after:content-[""] sm:text-lg after:lg:w-[40px]'>
                        Participation
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:gap-4">
                        <label className="mb-0 flex w-full cursor-pointer items-center justify-start sm:w-auto sm:justify-start">
                            <Checkbox
                                name="participation"
                                checked={showMyExams}
                                className="form-checkbox bg-white"
                                onChange={(e) => onParticipationFilterChange(e.target.checked)}
                            />
                            <span className="ms-2 text-sm text-gray-600 dark:text-gray-400">
                                My Exams Only
                            </span>
                        </label>
                    </div>
                </div>
            )}
            
            <div className="rounded-2xl border-gray-50 bg-gray-25 px-3 py-3 md:px-4 md:py-4 lg:rounded-[20px] lg:py-5">
                <div className='relative mb-4 pb-2 text-base font-semibold text-gray-500 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-[30px] after:bg-blue-400 after:content-[""] sm:text-lg after:lg:w-[40px]'>
                    Exam Type
                </div>
                <div className="grid grid-cols-1 gap-3 md:gap-4">
                    {filterOptions.examTypes.map((examType, index) => (
                        <label
                            key={index}
                            className="mb-0 flex w-full cursor-pointer items-center justify-start sm:w-auto sm:justify-start"
                        >
                            <Checkbox
                                name="type"
                                value={examType.value}
                                className="form-checkbox bg-white"
                                onChange={(e) =>
                                    onFilterChange('type', e.target.value)
                                }
                            />
                            <span className="ms-2 text-sm text-gray-600 dark:text-gray-400">
                                {examType.label}
                            </span>
                        </label>
                    ))}
                </div>
            </div>
            <div className="rounded-2xl border-gray-50 bg-gray-25 px-3 py-3 md:px-4 md:py-4 lg:rounded-[20px] lg:py-5">
                <div className='relative mb-4 pb-2 text-base font-semibold text-gray-500 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-[30px] after:bg-blue-400 after:content-[""] sm:text-lg after:lg:w-[40px]'>
                    Sort By
                </div>
                <div className="grid grid-cols-1 gap-3 md:gap-4">
                    {filterOptions.SortBy.map((sortOption, index) => (
                        <div key={index} className="custom-radionew">
                            <input
                                type="radio"
                                id={`sort${index}`}
                                name="sort"
                                value={sortOption.value}
                                onChange={(e) =>
                                    onSortChange(
                                        sortOption.name,
                                        e.target.value,
                                    )
                                }
                            />
                            <label
                                htmlFor={`sort${index}`}
                                className="!mb-0 text-sm text-gray-600 dark:text-gray-400"
                            >
                                {sortOption.label}
                            </label>
                        </div>
                    ))}
                </div>
            </div>
            {/* <div className="rounded-2xl border-gray-50 bg-gray-25 px-3 py-3 md:px-4 md:py-4 lg:rounded-[20px] lg:py-5">
                <div className='relative mb-4 pb-2 text-base font-semibold text-gray-500 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-[30px] after:bg-blue-400 after:content-[""] sm:text-lg after:lg:w-[40px]'>
                    Exam Name
                </div>
                <div className="grid grid-cols-1 gap-3 md:gap-4">
                    {filterOptions.ExamName.map((examNameOption, index) => (
                        <div key={index} className="custom-radionew">
                            <input
                                type="radio"
                                id={`examName${index}`}
                                name="name"
                                value={examNameOption.value}
                                onChange={(e) => onSortChange("name", e.target.value)}
                            />
                            <label
                                htmlFor={`examName${index}`}
                                className="!mb-0 text-sm text-gray-600 dark:text-gray-400"
                            >
                                {examNameOption.label}
                            </label>
                        </div>
                    ))}
                </div>
            </div> */}
        </div>
    );
}
