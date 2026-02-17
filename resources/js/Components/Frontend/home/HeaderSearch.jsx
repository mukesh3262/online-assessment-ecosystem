import Dropdown from '@/Components/Frontend/Dropdowns/Dropdown';
import { Inertia } from '@inertiajs/inertia';
import { useForm, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import crossIcon from '../../../../images/close.svg';

export default function HeaderSearch() {
    const { auth } = usePage().props;
    const userId = auth.user?.uuid;

    const [recentExams, setRecentExams] = useState([]);

    const { data, setData, post, errors, processing } = useForm({
        search: '',
    });

    const handleSearch = (e) => {
        e.preventDefault();
        if (data.search.trim() === '') {
            return;
        }
        post(route('global-search'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const handleSelectExam = (item) => {
        if (userId) {
            const key = `recentExams_${userId}`;
            const recentExams = JSON.parse(localStorage.getItem(key) || '[]');
            const updatedExams = [
                item,
                ...recentExams.filter((exam) => exam.id !== item.id),
            ].slice(0, 5);
            localStorage.setItem(key, JSON.stringify(updatedExams));
        }
        Inertia.visit(
            route('exams.details', { type: item?.route_type, exam: item.id }),
        );
    };

    useEffect(() => {
        if (!userId) return;
        const key = `recentExams_${userId}`;
        const savedExams = JSON.parse(localStorage.getItem(key) || '[]');
        setRecentExams(savedExams);
    }, [userId]);

    return (
        <Dropdown className="static sm:relative">
            <Dropdown.Trigger>
                <span className="icon-search-01 custom-icon cursor-pointer text-base sm:text-lg md:text-xl xl:text-2xl"></span>
            </Dropdown.Trigger>

            <Dropdown.Content
                dropdownMain="rounded-lg sm:rounded-xl sm:min-w-[360px] bg-white shadow-custom5 mobile:left-0 mobile:right-0 mobile:w-full border border-gray-50 overflow-hidden mt-4 sm:mt-5 md:mt-6"
                contentClasses="!ring-0 bg-white py-3 sm:py-4"
            >
                <form
                    onSubmit={handleSearch}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="mx-3 mb-4 flex h-[38px] items-center gap-[8px] rounded-lg border border-gray-300 px-3 sm:h-[48px] lg:mx-4 lg:rounded-xl">
                        <span className="icon-search-01 custom-icon text-base text-gray-300 placeholder:text-base sm:text-xl placeholder:sm:text-xl"></span>
                        <input
                            type="text"
                            placeholder="Search"
                            value={data.search}
                            onChange={(e) => setData('search', e.target.value)}
                            className="w-full !border-none p-0 !shadow-none !outline-none !ring-0 placeholder:text-gray-300"
                            onClick={(e) => e.stopPropagation()}
                            autoFocus
                        />
                        {data.search && (
                            <button
                                type="button"
                                onClick={() => setData('search', '')}
                                className="absolute right-6 text-gray-400 hover:text-gray-600"
                            >
                                <img
                                    src={crossIcon}
                                    alt="cross"
                                    className="h-5 w-5"
                                />
                            </button>
                        )}
                    </div>

                    {recentExams.length > 0 && (
                        <>
                            <p className="mb-3 px-3 text-xs font-normal text-gray-300 lg:px-4">
                                Recent Search
                            </p>
                            <div className="h-full max-h-[250px] space-y-[2px] overflow-y-auto">
                                {recentExams.map((result, index) => (
                                    <div
                                        key={index}
                                        onClick={() => handleSelectExam(result)}
                                        className="flex items-center gap-3 px-4 py-2 text-xs font-normal text-gray-700 hover:cursor-pointer hover:bg-gray-25 sm:text-sm"
                                    >
                                        <img
                                            src={result.attachment_url}
                                            alt={result.name}
                                            className="h-[50px] w-[50px] rounded-md border border-gray-200 object-cover sm:h-[60px] sm:w-[60px] md:h-[70px] md:w-[70px]"
                                        />
                                        <span className="line-clamp-2">
                                            {result.name}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    <div className="search-footer mt-3 flex justify-end gap-[16px] px-3 sm:gap-[20px] lg:mt-4 lg:gap-[24px] lg:px-4">
                        {recentExams.length > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    localStorage.removeItem(
                                        `recentExams_${userId}`,
                                    );
                                    setRecentExams([]);
                                }}
                                className="fonty-semibold text-sm text-blue-400"
                            >
                                Clear Recent
                            </button>
                        )}
                        <button
                            type="submit"
                            className="flex items-center justify-center whitespace-nowrap rounded-sm bg-blue-400 px-2 py-1.5 text-xs font-semibold text-white hover:bg-blue-300 sm:text-sm md:rounded-lg md:px-2.5 md:py-2 xl:px-[14px]"
                        >
                            Search
                        </button>
                    </div>
                </form>
            </Dropdown.Content>
        </Dropdown>
    );
}
