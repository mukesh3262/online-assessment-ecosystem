import InputError from '@/Components/Frontend/Form/InputError';
import ResultOverviewModal from '@/Components/Frontend/Modals/ResultOverviewModal';
import Pagination from '@/Components/Frontend/Pagination/Pagination';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { router } from '@inertiajs/react';
import debounce from 'lodash.debounce';
import { useEffect, useState } from 'react';
import Select from 'react-select';

export default function List({ result, pagination, sortData, examType }) {
    const [selectedType, setExamType] = useState(null);
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);

    const defaultSort = { updated_at: 'desc' };
    const [sort, setSort] = useState(defaultSort);
    const [selectedSort, setSelectedSort] = useState({
        value: 'updated_at',
        direction: 'desc',
        label: 'Date',
    });
    const fetchResultRank = (page = 1, search) => {
        router.post(
            route('result-and-rank'),
            { page, search, filters, sort },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };
    // Debounce search input
    const debouncedSearch = debounce((value) => {
        fetchResultRank(1, value);
    }, 500);

    // On input change
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearch(value);
        debouncedSearch(value);
    };
    const handleSortChange = (selected) => {
        setSort({ [selected.value]: selected.direction });
        setSelectedSort(selected);
        fetchResultRank(1, search);
    };

    const handleExamTypeChange = (selected) => {
        setExamType(selected);

        const updatedFilters = selected
            ? [{ column: 'type', value: selected.value }]
            : [];

        setFilters(updatedFilters);
        fetchResultRank(1, search);
    };

    useEffect(() => {
        fetchResultRank();
    }, [filters, sort]);

    return (
        <AuthenticatedLayout>
            <div className="mb-5 mt-5 sm:mb-6 md:mt-6 lg:mb-10">
                <div className="custom-container">
                    <div className="mb-6 flex flex-wrap items-center gap-[15px] lg:mb-6 lg:flex-nowrap lg:gap-[24px]">
                        <div className="lg:4/12 w-full">
                            <div className="font-regular text-center text-base text-gray-300 lg:max-w-[261px] lg:text-start mobile:text-[15px]">
                                <div className="flex h-[38px] items-center gap-[8px] rounded-lg border border-gray-50 px-3 sm:h-[48px] lg:rounded-xl">
                                    <span className="icon-search-01 custom-icon text-base text-gray-300 placeholder:text-base sm:text-xl placeholder:sm:text-xl"></span>
                                    <input
                                        type="text"
                                        placeholder="Search"
                                        value={search}
                                        onChange={handleSearchChange}
                                        className="w-full !border-none p-0 !shadow-none !outline-none !ring-0 placeholder:text-gray-300"
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="lg:8/12 w-full">
                            <div className="flex flex-wrap gap-4 lg:flex-nowrap lg:justify-end">
                                <div className="cmn-slct-dropdwon w-full lg:w-auto lg:max-w-[140px]">
                                    <Select
                                        defaultValue={selectedType}
                                        value={selectedType}
                                        options={examType}
                                        isClearable={true}
                                        placeholder={'Exam Type'}
                                        onChange={handleExamTypeChange}
                                        classNamePrefix="cmn-slect"
                                        // menuIsOpen={true}
                                    />

                                    <InputError
                                        // message={errors.name}
                                        className="mt-2"
                                    />
                                </div>
                                <div className="cmn-slct-dropdwon dropdwon-inwidth w-full lg:w-auto lg:max-w-[126px]">
                                    <Select
                                        defaultValue={selectedSort}
                                        value={selectedSort}
                                        onChange={(selected) =>
                                            handleSortChange(selected)
                                        }
                                        options={sortData}
                                        isClearable={true}
                                        placeholder={'Sort By'}
                                        // onChange={handleChange}
                                        classNamePrefix="cmn-slect"
                                        // menuIsOpen={true}
                                    />

                                    <InputError
                                        // message={errors.name}
                                        className="mt-2"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="overflow-hidden overflow-x-auto rounded-md border border-gray-50 lg:rounded-xl">
                        <table className="min-w-full">
                            <thead className="bg-primary-extra-light text-gray-700">
                                <tr>
                                    <th className="!px-4 !py-2.5 text-left md:!px-6 md:!py-3.5">
                                        Sr. No
                                    </th>
                                    <th className="!px-4 !py-2.5 text-left md:!px-6 md:!py-3.5">
                                        Exam Name
                                    </th>
                                    <th className="!px-4 !py-2.5 text-left md:!px-6 md:!py-3.5">
                                        Date & Time
                                    </th>
                                    <th className="!px-4 !py-2.5 text-left md:!px-6 md:!py-3.5">
                                        Total Score
                                    </th>
                                    <th className="!px-4 !py-2.5 text-left md:!px-6 md:!py-3.5">
                                        Rank
                                    </th>
                                    <th className="!px-4 !py-2.5 text-left md:!px-6 md:!py-3.5">
                                        Overall Percentage
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="text-gray-800">
                                {result.data.length > 0 ? (
                                    result.data.map((item, index) => (
                                        <tr
                                            className="cursor-pointer border-b last:border-b-0 hover:bg-primary-extra-light"
                                            onClick={() => {
                                                setSelectedItem(item);
                                                setIsOpen(true);
                                            }}
                                            key={index}
                                        >
                                            <td className="lg:min-w-auto !px-4 !py-2.5 !text-sm !font-normal !text-gray-400 sm:min-w-[140px] md:!px-6 md:!py-4.5 mobile:min-w-[120px]">
                                                {index + 1}
                                            </td>
                                            <td className="lg:min-w-auto px-4 py-2 font-semibold sm:min-w-[140px] mobile:min-w-[120px]">
                                                {item?.exam_name}
                                            </td>
                                            <td className="lg:min-w-auto !px-4 !py-2.5 !text-sm !font-normal !text-gray-400 sm:min-w-[140px] md:!px-6 md:!py-4.5 mobile:min-w-[120px]">
                                                {item?.exam_date}
                                            </td>
                                            <td className="lg:min-w-auto !px-4 !py-2.5 !text-sm !font-normal !text-gray-400 sm:min-w-[140px] md:!px-6 md:!py-4.5 mobile:min-w-[120px]">
                                                {item?.score}/
                                                {item?.total_score}
                                            </td>
                                            <td className="lg:min-w-auto !px-4 !py-2.5 !text-sm !font-normal !text-gray-400 sm:min-w-[140px] md:!px-6 md:!py-4.5 mobile:min-w-[120px]">
                                                {item?.rank
                                                    ? `${item.rank}/${item.total_ranks}`
                                                    : '---'}
                                            </td>
                                            <td className="lg:min-w-auto !px-4 !py-2.5 !text-sm !font-normal !text-gray-400 sm:min-w-[140px] md:!px-6 md:!py-4.5 mobile:min-w-[120px]">
                                                {item?.percentage}%
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="py-4 text-center"
                                        >
                                            No data available
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-[15px] lg:mb-10 lg:mt-6 lg:flex-nowrap lg:gap-[24px]">
                        <div className="lg:5/12 w-full">
                            <div className="font-regular text-center text-base text-gray-300 lg:text-start mobile:text-[15px]">
                                Showing {pagination.from} to {pagination.to} of{' '}
                                {pagination.total}
                            </div>
                        </div>
                        <div className="lg:7/12 w-full">
                            <Pagination
                                pagination={pagination}
                                onPageChange={fetchResultRank}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <ResultOverviewModal
                isOpen={isOpen}
                onClose={() => {
                    setIsOpen(false);
                    setSelectedItem(null);
                }}
                item={selectedItem}
            />
        </AuthenticatedLayout>
    );
}
