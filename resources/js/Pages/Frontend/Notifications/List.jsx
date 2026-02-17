import Pagination from '@/Components/Frontend/Pagination/Pagination';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { router } from '@inertiajs/react';
import { formatDistanceToNowStrict } from 'date-fns';

export default function List({ notifications, pagination }) {
    const handleNotificationClick = async (notification) => {
        router.visit(
            route('notification.show', { notification: notification.uuid }),
        );
    };

    const fetchNotifications = async (page) => {
        router.visit(route('notification.index', { page: page }));
    };

    const iconMap = {
        result_publish: 'icon-checkmark-circle-02',
        remind_exam: 'icon-clock-05',
        new_exam: 'icon-calendar-03',
    };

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
                                    {notifications.data.length > 0 ? (
                                        notifications.data.map(
                                            (notification, index) => (
                                                <div
                                                    key={index}
                                                    className="px-3 py-3 hover:cursor-pointer sm:px-4 sm:py-4"
                                                    onClick={() =>
                                                        handleNotificationClick(
                                                            notification,
                                                        )
                                                    }
                                                >
                                                    <div className="flex items-start gap-[10px] sm:gap-[12px]">
                                                        <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                                            {!notification.is_read && (
                                                                <span className="absolute right-0.5 top-0.5 h-[5px] w-[5px] rounded-full bg-green-800 ring-2 ring-white"></span>
                                                            )}
                                                            <span
                                                                className={`${iconMap[notification.target_type] || 'icon-calendar-03'} custom-icon text-base text-green-800 sm:text-xl`}
                                                            ></span>
                                                        </div>
                                                        <div className="flex w-full flex-wrap lg:flex-nowrap lg:justify-between">
                                                            <div className="space-y-1">
                                                                <div className="text-sm font-medium text-gray-500">
                                                                    {
                                                                        notification.title
                                                                    }
                                                                </div>
                                                                <p className="font-regular text-xs text-gray-400">
                                                                    {
                                                                        notification.message
                                                                    }
                                                                </p>
                                                            </div>
                                                            <span className="font-regular mt-1 w-full text-xs text-gray-300 lg:mt-0 lg:w-auto">
                                                                {formatDistanceToNowStrict(
                                                                    new Date(
                                                                        notification.created_at,
                                                                    ),
                                                                    {
                                                                        addSuffix: true,
                                                                    },
                                                                )}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ),
                                        )
                                    ) : (
                                        <div className="py-4 text-center text-gray-500">
                                            You don't have any notifications
                                            yet.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="mt-5 flex flex-wrap items-center gap-[15px] lg:mb-10 lg:mt-6 lg:flex-nowrap lg:gap-[24px]">
                            <div className="lg:5/12 w-full">
                                {pagination.total > 0 && (
                                    <div className="font-regular text-center text-base text-gray-300 lg:text-start mobile:text-[15px]">
                                        Showing {pagination.from} to{' '}
                                        {pagination.to} of {pagination.total}
                                    </div>
                                )}
                            </div>
                            <div className="lg:7/12 w-full">
                                <Pagination
                                    pagination={pagination}
                                    onPageChange={fetchNotifications}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
