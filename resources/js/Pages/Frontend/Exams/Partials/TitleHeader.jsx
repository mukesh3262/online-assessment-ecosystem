import { useEffect, useState, useRef } from 'react';
import { getSleepModeDetector } from '@/utils/sleepModeDetection';

export default function TitleHeader({
    exam,
    currentQuestionIndex,
    modalType,
    setModalType,
    setSubmitModal,
}) {
    const [countdown, setCountdown] = useState('Loading...');
    const [serverEndTime, setServerEndTime] = useState(null);
    const progressPercent = Math.round(
        ((currentQuestionIndex + 1) / exam.total_questions) * 100,
    );
    const [tenMinutesRemaining, setTenMinutesRemaining] = useState(false);
    const [isSleepMode, setIsSleepMode] = useState(false);
    const sleepDetectorRef = useRef(null);
    const serverCheckIntervalRef = useRef(null);
    const countdownIntervalRef = useRef(null);
    const callbacksRegisteredRef = useRef(false);

    useEffect(() => {
        // Debug: Check what date formats are available
        console.log('Exam date formats:', {
            end_date: exam.end_date,
            end_date_formatted: exam.end_date_formatted,
            end_date_time: exam.end_date_time,
            start_date: exam.start_date,
            start_date_formatted: exam.start_date_formatted,
            start_date_time: exam.start_date_time,
        });

        // Get singleton sleep mode detector
        sleepDetectorRef.current = getSleepModeDetector();

        const checkServerTime = async (isWakeUpCheck = false) => {
            try {
                // console.log('Checking server time for exam:', exam.id);
                const url = route('exam-time.status', exam.id);
                // console.log('Fetching time from:', url);

                const response = await fetch(url, {
                    method: 'GET',
                    credentials: 'same-origin', // Include cookies for authentication
                    headers: {
                        'Accept': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest', // Mark as AJAX request
                    }
                });

                // console.log('Response status:', response.status);

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const timeData = await response.json();
                // console.log('Time data received:', timeData);

                if (timeData.success) {
                    // Store the server's end time for local countdown
                    if (timeData.exam_end_time) {
                        setServerEndTime(new Date(timeData.exam_end_time));
                    }

                    // Always use server-authoritative countdown
                    setCountdown(timeData.time_remaining_formatted);

                    // Only trigger timeout if server confirms AND it's not a wake-up scenario
                    if (timeData.exam_state === 'completed') {
                        if (!isWakeUpCheck || timeData.time_remaining_seconds <= -60) {
                            // Either normal check OR wake up with >60 seconds overtime
                            // console.log('Server confirms exam completion:', {
                            //     isWakeUpCheck,
                            //     timeRemaining: timeData.time_remaining_seconds
                            // });
                            setModalType('timeout');
                            setSubmitModal(true);
                        } else {
                            // Wake up scenario with small overtime - give grace period
                            // console.log('Wake up grace period applied');
                        }
                        return;
                    }

                    // Show 10-minute warning (server-side calculation)
                    if (
                        timeData.time_remaining_seconds <= 600 && // 10 minutes
                        timeData.time_remaining_seconds > 0 &&
                        !tenMinutesRemaining &&
                        !modalType &&
                        !isSleepMode
                    ) {
                        setTenMinutesRemaining(true);
                        setModalType('timer');
                    }
                } else {
                    console.error('Server returned error:', timeData);
                    // Try to use a fallback calculation if server error
                    const fallbackTime = calculateFallbackTime();
                    setCountdown(fallbackTime);
                }
            } catch (error) {
                console.error('Server time check failed:', error);
                console.error('Error details:', error.message);
                // Use fallback calculation instead of showing error
                const fallbackTime = calculateFallbackTime();
                setCountdown(fallbackTime);
            }
        };

        // Fallback time calculation based on exam end time
        const calculateFallbackTime = () => {
            try {
                // Use the ISO formatted date string if available
                const endDateString = exam.end_date_time || exam.end_date_formatted || exam.end_date;
                const endTime = new Date(endDateString);
                const now = new Date();
                const diffMs = endTime - now;

                if (diffMs <= 0) {
                    return '0m : 0s';
                }

                const hours = Math.floor(diffMs / (1000 * 60 * 60));
                const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

                if (hours > 0) {
                    return `${hours}h : ${minutes}m : ${seconds}s`;
                }
                return `${minutes}m : ${seconds}s`;
            } catch (e) {
                console.error('Fallback calculation failed:', e);
                return 'Loading...';
            }
        };

        // Sleep mode handlers - register only once
        if (!callbacksRegisteredRef.current) {
            sleepDetectorRef.current.onSleepMode(() => {
                // console.log('Sleep mode detected - pausing aggressive checks');
                setIsSleepMode(true);
                if (serverCheckIntervalRef.current) {
                    clearInterval(serverCheckIntervalRef.current);
                }
            });

            sleepDetectorRef.current.onWakeUp((sleepDuration) => {
                // console.log('Wake up detected - resuming with server sync');
                setIsSleepMode(false);

                // Clear any existing interval before creating new one
                if (serverCheckIntervalRef.current) {
                    clearInterval(serverCheckIntervalRef.current);
                }

                // Immediate server check on wake up
                checkServerTime(true);

                // Resume regular intervals
                serverCheckIntervalRef.current = setInterval(() => checkServerTime(false), 30000);
            });

            callbacksRegisteredRef.current = true;
        }

        // Clear any existing intervals before starting new ones
        if (serverCheckIntervalRef.current) {
            clearInterval(serverCheckIntervalRef.current);
        }
        if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
        }

        // Initial check and start regular interval
        checkServerTime(false);
        serverCheckIntervalRef.current = setInterval(() => checkServerTime(false), 30000);

        // Start local countdown timer (updates every second)
        countdownIntervalRef.current = setInterval(() => {
            if (serverEndTime || exam.end_date_time || exam.end_date_formatted || exam.end_date) {
                const endTime = serverEndTime || new Date(exam.end_date_time || exam.end_date_formatted || exam.end_date);
                const now = new Date();
                const diffMs = endTime - now;

                if (diffMs <= 0) {
                    setCountdown('0m : 0s');
                    return;
                }

                const hours = Math.floor(diffMs / (1000 * 60 * 60));
                const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

                if (hours > 0) {
                    setCountdown(`${hours}h : ${minutes}m : ${seconds}s`);
                } else {
                    setCountdown(`${minutes}m : ${seconds}s`);
                }
            }
        }, 1000);

        // Cleanup on unmount
        return () => {
            if (serverCheckIntervalRef.current) {
                clearInterval(serverCheckIntervalRef.current);
            }
            if (countdownIntervalRef.current) {
                clearInterval(countdownIntervalRef.current);
            }
            // Don't destroy singleton, just let it be
            // Other components might be using it
        };
    }, [
        exam.id,
        setModalType,
        setSubmitModal,
    ]);

    return (
        <div className="mb-5 rounded-xl border border-gray-50 bg-primary-extra-light p-3 sm:p-4 lg:mb-6 lg:rounded-2xl">
            <div className="mb-4 flex flex-wrap items-center gap-[16px] sm:mb-5 md:mb-6 md:flex-nowrap md:justify-between">
                <div>
                    <div className="flex items-center gap-[12px]">
                        <div>
                            <span className="mb-0.5 block text-sm font-medium text-blue-400/80 sm:mb-1.5">
                                {exam?.type.label}
                            </span>
                            <p className="text-base font-bold sm:text-lg md:text-xl lg:text-2xl xl:text-[28px] xl:leading-[33px]">
                                {exam?.name}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            <div>
                <div className="flex items-center justify-between gap-3">
                    <p className="text-base font-normal text-gray-500 mobile:text-[15px]">
                        {progressPercent}%
                    </p>
                    <div className="text-base font-normal text-gray-400 mobile:text-[15px]">
                        Time Left:
                        <span className="ms-1 text-gray-500">{countdown}</span>
                    </div>
                </div>
                <div className="reltive relative mt-1 h-[8px] w-full overflow-hidden rounded bg-gray-50 mobile:h-[6px]">
                    <span
                        className="absolute inset-y-0 left-0 h-full rounded-md bg-blue-400"
                        style={{ width: `${progressPercent}%` }}
                    ></span>
                </div>
            </div>
        </div>
    );
}
