import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select from 'react-select';

export default function UserStats({
    userStats,
    recentRegistrations,
    selectedDate,
    dateFilter,
    handleDateChange,
}) {
    return (
        <div className="pt-5">
            <div className="mb-5 flex items-center justify-between">
                <h5 className="text-lg font-semibold dark:text-white-light">
                    User Stats
                </h5>
            </div>
            <div className="mb-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {/* Total No. of Active Users */}
                <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                    <div className="mb-2 text-dark">
                        <FontAwesomeIcon
                            icon="fa-solid fa-circle-user"
                            size="3x"
                        />
                    </div>
                    <div className="my-3 text-3xl font-bold text-dark">
                        {userStats?.totalActiveUsers}
                    </div>
                    <h5 className="text-lg font-semibold text-[#515365]">
                        Total No. of Active Users
                    </h5>
                </div>

                {/* Recent Registrations */}
                <div className="panel relative flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                    <div className="mb-2 text-dark">
                        <FontAwesomeIcon icon="fa-solid fa-clock" size="3x" />
                    </div>
                    <div className="my-3 text-3xl font-bold text-dark">
                        {recentRegistrations !== null ? recentRegistrations : 0}
                    </div>
                    <h5 className="text-lg font-semibold text-[#515365]">
                        Recent Registrations
                    </h5>

                    {/* Dropdown for filter */}
                    <div className="absolute right-0 top-0 text-xs">
                        <Select
                            id="date_filter"
                            defaultValue={selectedDate}
                            value={selectedDate}
                            options={dateFilter}
                            onChange={handleDateChange}
                            noOptionsMessage={() => 'No Exam Type Found'}
                            isSearchable={false}
                        />
                    </div>
                </div>

                {/* Total No. of Students */}
                <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                    <div className="mb-2 text-dark">
                        <FontAwesomeIcon icon="fa-solid fa-bell" size="3x" />
                    </div>
                    <div className="my-3 text-3xl font-bold text-dark">
                        {userStats?.totalStudents}
                    </div>
                    <h5 className="text-lg font-semibold text-[#515365]">
                        Total No. of Students
                    </h5>
                </div>

                {/* Total No. of Question Setters */}
                <div className="panel flex h-full flex-col items-center justify-center text-center sm:col-span-2 lg:col-span-1">
                    <div className="mb-2 text-dark">
                        <FontAwesomeIcon
                            icon="fa-solid fa-circle-check"
                            size="3x"
                        />
                    </div>
                    <div className="my-3 text-3xl font-bold text-dark">
                        {userStats?.totalQuestionSetters}
                    </div>
                    <h5 className="text-lg font-semibold text-[#515365]">
                        Total No. of Question Setters
                    </h5>
                </div>
            </div>
        </div>
    );
}
