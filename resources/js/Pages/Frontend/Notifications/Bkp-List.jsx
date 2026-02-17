import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';

export default function List({ notifications }) {
    console.log('notifications', notifications);
    return (
        <AuthenticatedLayout>
            <div className="">
                <div className="custom-container">
                    <div className="mx-auto lg:w-8/12">
                        <div className="pageheading my-4 md:my-5 lg:my-6">
                            <h1 className="text-xl font-bold text-gray-500 md:text-2xl">
                                Notifications
                            </h1>
                        </div>
                        <div className="mb-6 gap-5 lg:mb-10 lg:gap-[24px] xl:mb-10">
                            <div className="rounded-lg bg-white p-4 shadow-custom2 sm:p-5 md:rounded-xl md:p-6 lg:rounded-2xl">
                                <div className="space-y-[2px] divide-y-[1px] divide-gray-50">
                                    <div className="px-3 py-3 sm:px-4 sm:py-4">
                                        <div className="flex items-start gap-[10px] sm:gap-[12px]">
                                            <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                                <span className="absolute right-0.5 top-0.5 h-[5px] w-[5px] rounded-full bg-green-800 ring-2 ring-white"></span>
                                                <span className="icon-megaphone-01 custom-icon text-base text-green-800 sm:text-xl"></span>
                                            </div>
                                            <div className="flex w-full flex-wrap lg:flex-nowrap lg:justify-between">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-medium text-gray-500">
                                                        New Mock Test Available!
                                                    </div>
                                                    <p className="font-regular text-xs text-gray-400">
                                                        Try the latest NEET 2025
                                                        mock test and boost your
                                                        preparation.
                                                    </p>
                                                </div>
                                                <span className="font-regular mt-1 w-full text-xs text-gray-300 lg:mt-0 lg:w-auto">
                                                    30 sec ago
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-3 py-3 sm:px-4 sm:py-4">
                                        <div className="flex items-start gap-[10px] sm:gap-[12px]">
                                            <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                                <span className="absolute right-0.5 top-0.5 h-[5px] w-[5px] rounded-full bg-green-800 ring-2 ring-white"></span>
                                                <span className="icon-clock-05 custom-icon text-base text-green-800 sm:text-xl"></span>
                                            </div>
                                            <div className="flex w-full flex-wrap lg:flex-nowrap lg:justify-between">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-medium text-gray-500">
                                                        Exam Reminder!
                                                    </div>
                                                    <p className="font-regular text-xs text-gray-400">
                                                        Your NEET 2025 mock test
                                                        starts in 30 minutes.
                                                        Get ready!
                                                    </p>
                                                </div>
                                                <span className="font-regular mt-1 w-full text-xs text-gray-300 lg:mt-0 lg:w-auto">
                                                    2 min ago
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-3 py-3 sm:px-4 sm:py-4">
                                        <div className="flex items-start gap-[10px] sm:gap-[12px]">
                                            <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                                <span className="absolute right-0.5 top-0.5 h-[5px] w-[5px] rounded-full bg-green-800 ring-2 ring-white"></span>
                                                <span className="icon-rocket-01 custom-icon text-base text-green-800 sm:text-xl"></span>
                                            </div>
                                            <div className="flex w-full flex-wrap lg:flex-nowrap lg:justify-between">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-medium text-gray-500">
                                                        Rank Improved!
                                                    </div>
                                                    <p className="font-regular text-xs text-gray-400">
                                                        Great job! Your rank has
                                                        improved in the latest
                                                        test. Keep going!
                                                    </p>
                                                </div>
                                                <span className="font-regular mt-1 w-full text-xs text-gray-300 lg:mt-0 lg:w-auto">
                                                    1 day ago
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-3 py-3 sm:px-4 sm:py-4">
                                        <div className="flex items-start gap-[10px] sm:gap-[12px]">
                                            <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                                <span className="icon-calendar-03 custom-icon text-base text-green-800 sm:text-xl"></span>
                                            </div>
                                            <div className="flex w-full flex-wrap lg:flex-nowrap lg:justify-between">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-medium text-gray-500">
                                                        Upcoming Exam Alert!
                                                    </div>
                                                    <p className="font-regular text-xs text-gray-400">
                                                        A new NEET 2025
                                                        full-length test is
                                                        scheduled for next week.
                                                    </p>
                                                </div>
                                                <span className="font-regular mt-1 w-full text-xs text-gray-300 lg:mt-0 lg:w-auto">
                                                    8 days ago
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-3 py-3 sm:px-4 sm:py-4">
                                        <div className="flex items-start gap-[10px] sm:gap-[12px]">
                                            <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                                <span className="icon-repeat custom-icon text-base text-green-800 sm:text-xl"></span>
                                            </div>
                                            <div className="flex w-full flex-wrap lg:flex-nowrap lg:justify-between">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-medium text-gray-500">
                                                        Retake Your Test!
                                                    </div>
                                                    <p className="font-regular text-xs text-gray-400">
                                                        Improve your score by
                                                        retaking your last mock
                                                        test.
                                                    </p>
                                                </div>
                                                <span className="font-regular mt-1 w-full text-xs text-gray-300 lg:mt-0 lg:w-auto">
                                                    2 week ago
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-3 py-3 sm:px-4 sm:py-4">
                                        <div className="flex items-start gap-[10px] sm:gap-[12px]">
                                            <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                                <span className="icon-checkmark-circle-02 custom-icon text-base text-green-800 sm:text-xl"></span>
                                            </div>
                                            <div className="flex w-full flex-wrap lg:flex-nowrap lg:justify-between">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-medium text-gray-500">
                                                        Result Published!
                                                    </div>
                                                    <p className="font-regular text-xs text-gray-400">
                                                        Your latest mock test
                                                        result is now available.
                                                        Check your performance.
                                                    </p>
                                                </div>
                                                <span className="font-regular mt-1 w-full text-xs text-gray-300 lg:mt-0 lg:w-auto">
                                                    2 week ago
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="px-3 py-3 sm:px-4 sm:py-4">
                                        <div className="flex items-start gap-[10px] sm:gap-[12px]">
                                            <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                                <span className="icon-calendar-03 custom-icon text-base text-green-800 sm:text-xl"></span>
                                            </div>
                                            <div className="flex w-full flex-wrap lg:flex-nowrap lg:justify-between">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-medium text-gray-500">
                                                        Upcoming Exam Alert!
                                                    </div>
                                                    <p className="font-regular text-xs text-gray-400">
                                                        A new NEET 2025
                                                        full-length test is
                                                        scheduled for next week.
                                                    </p>
                                                </div>
                                                <span className="font-regular mt-1 w-full text-xs text-gray-300 lg:mt-0 lg:w-auto">
                                                    8 days ago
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
        </AuthenticatedLayout>
    );
}
