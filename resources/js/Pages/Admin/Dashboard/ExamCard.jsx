import { calculateCountdown } from '@/utils/timeUtils';
import { useEffect, useState } from 'react';

export default function ExamCard({
    attachment_url,
    exam_status,
    name,
    start_date_formatted,
    end_date_formatted,
    start_date,
    cursor = 'pointer',
    onRemoveExam,
    total_students,
    total_attendees,
}) {
    const [countdown, setCountdown] = useState('');

    useEffect(() => {
        const updateCountdown = () => {
            let countdownStr = '';
            if (exam_status === 'Scheduled') {
                countdownStr = calculateCountdown(start_date_formatted); // For "Scheduled", use start time
            } else if (exam_status === 'Active') {
                countdownStr = calculateCountdown(end_date_formatted); // For "Ongoing", use end time
            }
            setCountdown(countdownStr);
            if (
                countdownStr === '0m : 0s' &&
                (exam_status == 'Scheduled' || exam_status == 'Active')
            ) {
                onRemoveExam();
            }
        };

        if (exam_status === 'Completed') {
            return; // Exit the useEffect without setting the interval
        }

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [start_date_formatted, end_date_formatted, exam_status, onRemoveExam]);

    const statusClasses = {
        Completed: 'bg-green-100 text-green-800',
        Active: 'bg-orange-50 text-orange-500',
        Scheduled: 'bg-purple-50 text-blue-400',
    };

    return (
        <div
            className={`overflow-hidden rounded-xl border-[2px] border-gray-50 bg-white sm:rounded-xl md:rounded-2xl lg:rounded-[20px] ${
                cursor === 'pointer' ? 'cursor-pointer' : 'cursor-default'
            }`}
            // onClick={onClick}
        >
            {/* Exam Image */}
            <img
                src={attachment_url}
                alt={name}
                className="h-40 w-full object-cover"
            />

            {/* Card Content */}
            <div className="border-t-[2px] border-gray-50 px-3 pb-3.5 pt-3 sm:px-4 sm:pb-4 sm:pt-4">
                <div className="mb-2.5 sm:mb-3">
                    <div className="flex items-center justify-between">
                        {/* Title */}
                        <h6 className="text-[17px] font-bold text-gray-500 sm:text-xl">
                            {name}
                        </h6>

                        {/* Status Badge */}
                        <span
                            className={`rounded-md px-2 py-1 text-xs font-normal sm:rounded-lg sm:py-1.5 ${statusClasses[exam_status] || 'bg-gray-200 text-gray-500'}`}
                        >
                            {exam_status}
                        </span>
                    </div>
                </div>

                {/* Date & Countdown */}
                <ul className="space-y-1 sm:space-y-1.5">
                    <li className="flex items-center gap-[6px]">
                        <span className="icon-calendar-03 custom-icon text-base text-gray-400 sm:text-lg"></span>
                        <p className="text-sm font-normal text-gray-400/80">
                            {start_date}
                        </p>
                    </li>

                    {exam_status == 'Scheduled' && (
                        <>
                            <li className="flex items-center gap-[6px]">
                                <span className="icon-clock-05 custom-icon text-base text-gray-400 sm:text-lg"></span>
                                <p className="text-sm font-normal text-gray-400/80">
                                    {countdown}
                                </p>
                            </li>

                            <li className="flex items-center gap-[6px]">
                                <span className="icon-user custom-icon text-base text-gray-400 sm:text-lg"></span>
                                <p className="text-sm font-normal text-gray-400/80">
                                    {total_attendees}
                                </p>
                            </li>
                        </>
                    )}

                    {exam_status == 'Completed' && (
                        <li className="flex items-center gap-[6px]">
                            <span className="icon-user custom-icon text-base text-gray-400 sm:text-lg"></span>
                            <p className="text-sm font-normal text-gray-400/80">
                                {total_students}
                            </p>
                        </li>
                    )}
                </ul>
            </div>
        </div>
    );
}
