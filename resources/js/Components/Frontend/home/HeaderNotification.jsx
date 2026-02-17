import Dropdown from '@/Components/Frontend/Dropdowns/Dropdown';
import { router, usePage } from '@inertiajs/react';
import { formatDistanceToNowStrict } from 'date-fns';

export default function HeaderNotification() {
    const { auth } = usePage().props;
    const notifications = auth.user?.notifications;
    const unreadNotifications = notifications?.filter(
        (notification) => notification.is_read === 0,
    );

    const iconMap = {
        result_publish: 'icon-checkmark-circle-02',
        remind_exam: 'icon-clock-05',
        new_exam: 'icon-calendar-03',
    };

    const handleNotificationClick = async (notification) => {
        router.visit(
            route('notification.show', { notification: notification.uuid }),
        );
    };

    return (
        <Dropdown className="static sm:relative">
            <Dropdown.Trigger className="relative cursor-pointer">
                {unreadNotifications?.length > 0 && (
                    <span className="absolute right-0 top-0 inline-flex h-2 w-2 items-center justify-center rounded-full bg-red-500"></span>
                )}
                <span className="icon-notification-02 custom-icon cursor-pointer text-base sm:text-lg md:text-xl xl:text-2xl"></span>
            </Dropdown.Trigger>

            <Dropdown.Content
                dropdownMain="rounded-lg sm:rounded-xl sm:min-w-[360px] bg-white shadow-custom5 mobile:left-0 mobile:right-0 mobile:w-full border border-gray-50 overflow-hidden mt-4 sm:mt-5 md:mt-6"
                contentClasses="!ring-0 bg-white"
            >
                <div className="flex items-center justify-between gap-[8px] border-b border-gray-50 px-3 py-3 sm:px-4 sm:py-4">
                    <h5 className="text-lg font-bold text-gray-500 sm:text-xl">
                        Notifications
                    </h5>
                    <div className="flex items-center gap-[8px] md:gap-[16px]">
                        <div className="notification-tag rounded-[4px] bg-purple-25 px-2 py-1 text-xs font-medium text-blue-400">
                            {unreadNotifications.length} New
                        </div>
                        <span
                            className="icon-mail-open-01 custom-icon text-lg text-gray-300 hover:cursor-pointer sm:text-xl"
                            title="Mark all as read"
                            onClick={() =>
                                router.get(route('notification.mark-all-read'))
                            }
                        />
                    </div>
                </div>
                <div
                    className="h-full max-h-[470px] space-y-[2px] divide-y-[1px] divide-gray-50 overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                >
                    {notifications.length > 0 ? (
                        <div className="px-3 py-3 hover:cursor-pointer sm:px-4 sm:py-4">
                            {notifications.map((notification, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-[10px] sm:gap-[12px]"
                                    onClick={() =>
                                        handleNotificationClick(notification)
                                    }
                                >
                                    <div className="bg-custom-gradient relative flex min-h-[30px] min-w-[30px] items-center justify-center rounded-lg sm:min-h-10 sm:min-w-10 sm:rounded-xl">
                                        {!notification.is_read && (
                                            <span className="absolute right-0.5 top-0.5 h-[5px] w-[5px] rounded-full bg-green-800 ring-2 ring-white"></span>
                                        )}

                                        <span
                                            className={`${iconMap[notification.target_type] || 'icon-calendar-03'} custom-icon text-base text-green-800 sm:text-xl`}
                                        ></span>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="text-sm font-medium text-gray-500">
                                            {notification.title}
                                        </div>
                                        <p className="font-regular text-xs text-gray-400">
                                            {notification.message}
                                        </p>
                                        <span className="font-regular text-xs text-gray-300">
                                            {formatDistanceToNowStrict(
                                                new Date(
                                                    notification.created_at,
                                                ),
                                                { addSuffix: true },
                                            )}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="font-regular px-3 py-4 text-center text-sm text-gray-400">
                            You don't have any notifications yet.
                        </div>
                    )}
                </div>
                <button
                    type="button"
                    className="fonty-semibold w-full border-t border-gray-50 px-3 py-3 text-center text-sm font-semibold text-blue-400 sm:px-4 sm:py-4"
                    onClick={() => router.visit(route('notification.index'))}
                >
                    View All Notifications
                </button>
            </Dropdown.Content>
        </Dropdown>
    );
}
