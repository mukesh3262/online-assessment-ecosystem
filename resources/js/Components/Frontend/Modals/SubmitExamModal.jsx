import { calculateCountdown } from '@/utils/timeUtils';
import { Dialog, Transition } from '@headlessui/react';
import { router } from '@inertiajs/react';
import {
    forwardRef,
    Fragment,
    useEffect,
    useImperativeHandle,
    useState,
} from 'react';

const SubmitExamModal = forwardRef(
    (
        {
            isOpen,
            onClose,
            title,
            message,
            showSummary = false,
            GoBackButton = false,
            submitButtonText,
            iconName,
            questions,
            answersMap,
            exam,
            getAnswerStats,
        },
        ref,
    ) => {
        const [countdown, setCountdown] = useState('');
        // const stats = getAnswerStats();

        useEffect(() => {
            if (isOpen && exam) {
                const updateCountdown = () => {
                    const countdownStr = calculateCountdown(exam.end_date_time);
                    setCountdown(countdownStr);
                };

                updateCountdown();
                const interval = setInterval(updateCountdown, 1000);
                return () => clearInterval(interval);
            }
        }, [isOpen, exam]);

        useImperativeHandle(ref, () => ({
            submitExamHandler,
        }));

        const submitExamHandler = () => {
            const payloads = questions.map((question) => {
                const questionId = question.id;
                let payload = answersMap[questionId];

                if (!payload) {
                    payload = {
                        question_id: questionId,
                        given_text_answer: null,
                        given_option_id: null,
                        is_attempted: false,
                        is_answered: false,
                        marked_for_review: false,
                        question_type: question.type,
                    };
                } else {
                    payload = {
                        ...payload,
                        marked_for_review: payload.marked_for_review || false,
                    };
                }

                return payload;
            });

            router.visit(route('exams.submit', { exam: exam.id }), {
                method: 'post',
                data: { answers: payloads },
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    onClose();
                    router.visit(
                        route('exams.submitted', {
                            type: 'ongoing',
                            exam: exam.id,
                        }),
                    );
                },
                onError: (errors) => {
                    console.error('Error submitting exam:', errors);
                },
            });
        };

        return (
            <Transition appear show={isOpen} as={Fragment}>
                <Dialog as="div" open={isOpen} onClose={() => {}} static>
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
                                        <div className="mx-auto mb-1.5 flex h-12 w-12 items-center justify-center rounded-full bg-orange-200 sm:mb-4 md:h-[60px] md:w-[60px]">
                                            <span
                                                className={`icon-${iconName} custom-icon text-xl text-orange-500 md:text-2xl lg:text-[30px]`}
                                            ></span>
                                        </div>
                                        <div className="text-center text-white-dark">
                                            <h6 className="text-base font-bold text-gray-500 sm:text-lg md:text-xl">
                                                {title}
                                            </h6>
                                            <p className="text-[15px] text-gray-400 sm:text-base">
                                                {message}
                                            </p>
                                        </div>

                                        {showSummary && (
                                            <div className="pt-2.5 sm:pt-3.5">
                                                <div className="flex items-center justify-between gap-[16px] border-b border-gray-50 py-2 sm:py-3 mobile:py-1.5">
                                                    <div className="flex items-center gap-[6px] sm:gap-[8px]">
                                                        <span className="icon-clock-01 custom-icon text-lg text-gray-400 sm:text-xl"></span>
                                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base sm:leading-5">
                                                            Time Left
                                                        </p>
                                                    </div>
                                                    <div className="text-[15px] font-normal text-gray-500 sm:text-base sm:leading-5">
                                                        {countdown}
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between gap-[16px] border-b border-gray-50 py-2 sm:py-3 mobile:py-1.5">
                                                    <div className="flex items-center gap-[6px] sm:gap-[8px]">
                                                        <span className="icon-checkmark-circle-02 custom-icon text-lg text-gray-400 sm:text-xl"></span>
                                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base sm:leading-5">
                                                            Attempted
                                                        </p>
                                                    </div>
                                                    <div className="text-[15px] font-normal text-gray-500 sm:text-base sm:leading-5">
                                                        {
                                                            getAnswerStats()
                                                                .attempted
                                                        }
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between gap-[16px] border-b border-gray-50 py-2 sm:py-3 mobile:py-1.5">
                                                    <div className="flex items-center gap-[6px] sm:gap-[8px]">
                                                        <span className="icon-cancel-circle custom-icon text-lg text-gray-400 sm:text-xl"></span>
                                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base sm:leading-5">
                                                            Not Answered
                                                        </p>
                                                    </div>
                                                    <div className="text-[15px] font-normal text-gray-500 sm:text-base sm:leading-5">
                                                        {
                                                            getAnswerStats()
                                                                .notAnswered
                                                        }
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between gap-[16px] border-b border-gray-50 py-2 sm:py-3 mobile:py-1.5">
                                                    <div className="flex items-center gap-[6px] sm:gap-[8px]">
                                                        <span className="icon-flag-03 custom-icon text-lg text-gray-400 sm:text-xl"></span>
                                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base sm:leading-5">
                                                            Marked for Review
                                                        </p>
                                                    </div>
                                                    <div className="text-[15px] font-normal text-gray-500 sm:text-base sm:leading-5">
                                                        {
                                                            getAnswerStats()
                                                                .markedForReview
                                                        }
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className="mt-5 flex items-center justify-center gap-[16px] sm:mt-6 md:mt-7 lg:mt-8 xl:mt-10">
                                            {GoBackButton && (
                                                <button
                                                    onClick={onClose}
                                                    type="button"
                                                    className="flex items-center justify-center whitespace-nowrap rounded-lg border border-green-400 bg-white px-4 py-3 text-xs font-semibold text-green-400 hover:bg-green-400 hover:text-white sm:text-sm md:rounded-xl md:px-2.5 md:py-2 lg:px-5 lg:py-3 xl:px-[20px] mobile:py-2.5"
                                                >
                                                    Go Back
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={submitExamHandler}
                                                className="broder-transparent flex items-center justify-center whitespace-nowrap rounded-lg border bg-blue-400 px-4 py-3 text-xs font-semibold text-white hover:bg-blue-300 sm:text-sm md:rounded-xl md:px-2.5 md:py-2 lg:px-5 lg:py-3 xl:px-[20px] mobile:py-2.5"
                                            >
                                                {submitButtonText}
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
    },
);

export default SubmitExamModal;
