import { calculateCountdown } from '@/utils/timeUtils';
import { Dialog, Transition } from '@headlessui/react';
import Lottie from 'lottie-react';
import { Fragment, useEffect, useState } from 'react';

const ExamTimerModal = ({ isOpen, onClose, timerAnimation, exam }) => {
    const [countdown, setCountdown] = useState('');

    useEffect(() => {
        const updateCountdown = () => {
            // Get the countdown string
            const countdownStr = calculateCountdown(exam.end_date_time);

            // Remove the 'm' from minutes and 's' from seconds if they exist, then split into minutes and seconds
            const sanitizedCountdown = countdownStr
                .replace(/[ms]/g, '')
                .split(':');
            setCountdown(sanitizedCountdown);
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [exam.end_date_time]);

    // const [minutes, seconds] = countdown.split(':');
    // Format minutes and seconds to have leading zeros if they are less than 10
    const minutesRaw = countdown?.[0] || '00';
    const secondsRaw = countdown?.[1] || '00';

    const formattedMinutes = minutesRaw
        .padStart(2, '0')
        .slice(-2)
        .split('')
        .map(Number)
        .filter((num) => !isNaN(num));
    const formattedSeconds = secondsRaw
        .padStart(2, '0')
        .slice(-2)
        .split('')
        .map(Number)
        .filter((num) => !isNaN(num));

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" open={isOpen} onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0" />
                </Transition.Child>
                <div
                    id="standard_modal"
                    className="fixed inset-0 z-[999] overflow-y-auto bg-[black]/60"
                >
                    <div className="flex min-h-screen items-start justify-center px-4">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="panel my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark">
                                <div className="px-4 py-5 sm:py-6">
                                    <Lottie
                                        animationData={timerAnimation}
                                        loop
                                        autoplay
                                        className="mx-auto mb-4 h-[45px] w-[45px] md:h-[80px] md:w-[80px]"
                                    />

                                    <div className="pb-4 text-center text-white-dark">
                                        <h6 className="text-lg font-bold text-blue-400 sm:text-lg md:text-xl">
                                            Last 10 Minutes Remaining!
                                        </h6>
                                        <p className="text-base text-gray-400">
                                            Please review your answers carefully
                                            and{' '}
                                            <br className="hidden md:block" />
                                            submit before time runs out.
                                        </p>
                                    </div>
                                    <div className="flex justify-center space-x-4">
                                        <div className="flex h-12 w-10 items-center justify-center rounded-lg bg-black font-mono text-lg font-medium text-white sm:h-14 sm:w-12 sm:text-xl md:rounded-xl">
                                            {0} {/* First digit of minutes */}
                                        </div>
                                        <div className="flex h-12 w-10 items-center justify-center rounded-lg bg-black font-mono text-lg font-medium text-white sm:h-14 sm:w-12 sm:text-xl md:rounded-xl">
                                            {formattedMinutes[0]}{' '}
                                            {/* Second digit of minutes */}
                                        </div>
                                        <div className="flex items-center text-3xl text-gray-500">
                                            :
                                        </div>
                                        <div className="flex h-12 w-10 items-center justify-center rounded-lg bg-black font-mono text-lg font-medium text-white sm:h-14 sm:w-12 sm:text-xl md:rounded-xl">
                                            {formattedSeconds[0]}{' '}
                                            {/* First digit of seconds */}
                                        </div>
                                        <div className="flex h-12 w-10 items-center justify-center rounded-lg bg-black font-mono text-lg font-medium text-white sm:h-14 sm:w-12 sm:text-xl md:rounded-xl">
                                            {formattedSeconds[1]}{' '}
                                            {/* Second digit of seconds */}
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-center">
                                        {/* <button type="button"  className="btn btn-outline-danger">
                                                Discard
                                            </button> */}
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="mt-5 flex items-center justify-center whitespace-nowrap rounded-lg bg-blue-400 px-4 py-3 text-xs font-semibold text-white hover:bg-blue-300 sm:mt-6 sm:text-sm md:mt-7 md:rounded-xl md:px-2.5 md:py-2 lg:mt-8 lg:px-5 lg:py-3 xl:mt-10 xl:px-[20px]"
                                        >
                                            Ok, Got it
                                        </button>
                                    </div>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

export default ExamTimerModal;
