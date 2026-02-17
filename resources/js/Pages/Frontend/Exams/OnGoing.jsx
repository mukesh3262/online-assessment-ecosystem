import InputLabel from '@/Components/Admin/Form/InputLabel';
import Breadcrumb from '@/Components/Frontend/Breadcrumb/Breadcrumb';
import InputError from '@/Components/Frontend/Form/InputError';
import MathRenderer from '@/Components/Frontend/MathRenderer';
import ExamModal from '@/Components/Frontend/Modals/ExamMissedModal';
import ExamNotAuthenticatedModal from '@/Components/Frontend/Modals/ExamNotAuthenticatedModal';
import ExamPausedModal from '@/Components/Frontend/Modals/ExamPausedModal';
import ExamTimerModal from '@/Components/Frontend/Modals/ExamTimerModal';
import SubmitExamModal from '@/Components/Frontend/Modals/SubmitExamModal';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import checkNetworkStatus from '@/utils/checkNetworkStatus';
import { getSleepModeDetector } from '@/utils/sleepModeDetection';
import { Textarea } from '@headlessui/react';
import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import timerAnimation from '../../../../images/timer.json';
import QuestionSidebar from './Partials/QuestionSidebar';
import TitleHeader from './Partials/TitleHeader';

export default function OnGoing({
    auth,
    currentPageType,
    exam,
    questions,
    modelType = null,
    initialAnswersMap,
    tabChangeCount,
}) {
    const breadcrumbItems = [
        {
            label: `${currentPageType.charAt(0).toUpperCase()}${currentPageType.slice(1)} Exam`,
            href: route('exams.index', { type: currentPageType }),
        },
        { label: exam?.name },
    ];

    const isOnline = checkNetworkStatus();
    const [modalType, setModalType] = useState(modelType);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isModalOpen, setSubmitModal] = useState(false);
    const [activeQuestion, setActiveQuestion] = useState({
        id: questions[0]?.id, // Default to the first question
        type: questions[0]?.type, // Default to the first question's type
    });
    const [dirtyQuestions, setDirtyQuestions] = useState(new Set());
    const [savedQuestions, setSavedQuestions] = useState(new Set());
    const [answersMap, setAnswersMap] = useState(initialAnswersMap || {});
    const [changeWindow, setChangeWindow] = useState(tabChangeCount);
    const [examModal, setExamModal] = useState(false);
    const sleepDetectorRef = useRef(null);
    const callbacksRegisteredRef = useRef(false);
    const tabChangeCountRef = useRef(changeWindow);

    const modalRef = useRef();

    // Update ref when state changes
    useEffect(() => {
        tabChangeCountRef.current = changeWindow;
    }, [changeWindow]);

    useEffect(() => {
        console.log('=== Initializing Tab Change Detection ===');
        console.log('Current tab change count:', changeWindow);
        console.log('Initial examModal state:', examModal);

        // Get singleton sleep mode detector
        sleepDetectorRef.current = getSleepModeDetector();

        // Register callbacks only once to avoid duplicates
        if (!callbacksRegisteredRef.current) {
            // Only count REAL tab switches (not sleep mode)
            sleepDetectorRef.current.onTabSwitch(() => {
                console.log('🔴 TAB SWITCH CALLBACK TRIGGERED!');
                const currentCount = tabChangeCountRef.current;
                const newCount = currentCount + 1;
                console.log('Previous count:', currentCount, 'New count:', newCount);

                setChangeWindow(newCount);
                setExamModal(true);

                console.log('Setting examModal to true - warning should show');
                console.log('Real tab switch detected, count:', newCount);

                // Only track tab change if exam.id exists
                if (exam?.id) {
                    // Use fetch API instead of router.visit to avoid Inertia version error
                    fetch(route('exams.tab-change', { exam: exam.id }), {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                            'X-Requested-With': 'XMLHttpRequest',
                            'Accept': 'application/json',
                        },
                        credentials: 'same-origin',
                        body: JSON.stringify({
                            change_count: newCount,
                        }),
                    })
                    .then(response => {
                        if (response.ok) {
                            console.log('Tab change tracked successfully');
                        } else {
                            console.error('Tab change tracking failed:', response.status);
                        }
                    })
                    .catch(error => {
                        console.error('Failed to track tab change:', error);
                        // Continue showing modal even if tracking fails
                    });
                }
            });

            // Log sleep mode events (but don't count as tab changes)
            sleepDetectorRef.current.onSleepMode(() => {
                console.log('💤 Device sleep detected - NOT counting as tab change');
            });

            sleepDetectorRef.current.onWakeUp((duration) => {
                console.log('⏰ Device wake up detected after', duration, 'ms - NOT counting as tab change');
            });

            callbacksRegisteredRef.current = true;
        }

        return () => {
            console.log('Cleaning up tab change detector');
            // Don't destroy singleton, just let it be
            // Other components might be using it
        };
    }, [exam?.id]); // Only depend on exam.id, not changeWindow

    const [hasAutoSubmitted, setHasAutoSubmitted] = useState(false);

    useEffect(() => {
        if (changeWindow >= 3 && !hasAutoSubmitted) {
            console.log('Auto-submitting due to 3 REAL tab changes');
            setHasAutoSubmitted(true); // Prevent multiple submissions

            // Prepare all answers for submission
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

            // Directly submit the exam
            router.visit(route('exams.submit', { exam: exam.id }), {
                method: 'post',
                data: {
                    answers: payloads,
                    reason: 'auto_submitted_tab_changes'
                },
                preserveScroll: false,
                preserveState: false,
                onSuccess: () => {
                    console.log('Exam auto-submitted successfully due to 3 tab changes');
                },
                onError: (errors) => {
                    console.error('Error auto-submitting exam:', errors);
                    setHasAutoSubmitted(false); // Allow retry on error
                },
            });
        }
    }, [changeWindow, hasAutoSubmitted, questions, answersMap, exam.id]);

    // Debug effect to monitor modal state
    useEffect(() => {
        console.log('📊 examModal state changed to:', examModal);
        if (examModal) {
            console.log('✅ Warning modal should be visible now');
        }
    }, [examModal]);

    useEffect(() => {
        if (!isOnline) {
            console.log('isOnline', isOnline);
            setModalType('offline');
        }

        if (questions.length > 0) {
            const current = questions[currentQuestionIndex];
            setActiveQuestion({
                id: current?.id,
                type: current?.type,
            });

            setSavedQuestions((prev) => {
                const updated = new Set(prev);
                updated.add(current.id);
                return updated;
            });

            setAnswersMap((prev) => {
                if (prev[current.id]) return prev;

                const updatedAnswersMap = {
                    ...prev,
                    [current.id]: {
                        question_id: current.id,
                        given_text_answer: null,
                        given_option_ids: [],
                        is_attempted: true,
                        is_answered: false,
                        marked_for_review: false,
                        question_type: current.type,
                    },
                };

                return updatedAnswersMap;
            });
        }

        // Removed manual MathJax rendering - now handled by MathRenderer component
    }, [currentQuestionIndex, questions, isOnline]);

    const handleAnswerChange = (question, optionId) => {
        const isMcq = question.type === 'mcq';
        const isBlanks = question.type === 'blanks';

        setAnswersMap((prev) => {
            const existingAnswer = prev[question.id] || {};

            let updatedOptionIds = [];

            if (isMcq) {
                // Toggle the optionId in the array
                const prevIds = existingAnswer.given_option_ids || [];

                if (prevIds.includes(optionId)) {
                    // Remove if already selected
                    updatedOptionIds = prevIds.filter((id) => id !== optionId);
                } else {
                    // Add new optionId
                    updatedOptionIds = [...prevIds, optionId];
                }
            }

            const updatedAnswer = {
                question_id: question.id,
                given_text_answer: isBlanks ? optionId : null,
                given_option_ids: isMcq ? updatedOptionIds : [],
                is_attempted: true,
                is_answered: isMcq ? updatedOptionIds.length > 0 : !!optionId,
                marked_for_review: false,
                question_type: question.type,
            };

            return {
                ...prev,
                [question.id]: updatedAnswer,
            };
        });

        setDirtyQuestions((prev) => new Set(prev).add(question.id));
    };

    const handleClearResponse = (questionId) => {
        setAnswersMap((prev) => {
            const updated = { ...prev };

            // If no answer exists for this question, skip
            if (!updated[questionId]) return prev;

            updated[questionId] = {
                ...updated[questionId],
                given_text_answer: null,
                given_option_ids: [],
                is_attempted: true,
                is_answered: false,
                // Preserve marked_for_review if already set
                marked_for_review: false,
            };

            return updated;
        });

        // Mark question as dirty so it will be saved on submit
        setDirtyQuestions((prev) => {
            const updated = new Set(prev);
            updated.add(questionId);
            return updated;
        });
    };

    const handleNextQuestion = (type = null) => {
        const question = questions[currentQuestionIndex];
        const questionId = question.id;
        let payload = answersMap[questionId];

        const isSavedBefore = savedQuestions.has(questionId);
        const isDirty = dirtyQuestions.has(questionId);
        const shouldSave = !isSavedBefore || isDirty;

        if (!payload) {
            // No answer at all
            payload = {
                question_id: questionId,
                given_text_answer: null,
                given_option_ids: [],
                is_attempted: true,
                is_answered: false,
                marked_for_review: false, // ← Important
                question_type: question.type,
            };
        } else {
            payload = {
                ...payload,
            };
        }

        setAnswersMap((prev) => ({
            ...prev,
            [questionId]: payload,
        }));

        if (shouldSave) {
            router.visit(route('exams.store-answer', { exam: exam.id }), {
                method: 'post',
                data: payload,
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    console.log('Answer stored successfully');
                    setDirtyQuestions((prev) => {
                        const updated = new Set(prev);
                        updated.delete(questionId);
                        return updated;
                    });

                    setSavedQuestions((prev) => {
                        const updated = new Set(prev);
                        updated.add(questionId);
                        return updated;
                    });

                    if (type !== 'submit') goToNextQuestion();
                },
                onError: (errors) => {
                    console.error('Error storing answer:', errors);
                },
            });
        } else {
            if (type !== 'submit') goToNextQuestion();
        }
    };

    // Helper to go to next question
    const goToNextQuestion = () => {
        setCurrentQuestionIndex((prev) =>
            prev + 1 < questions.length ? prev + 1 : prev,
        );
    };

    const handlePreviousQuestion = () => {
        setCurrentQuestionIndex((prevIndex) => {
            return prevIndex > 0 ? prevIndex - 1 : prevIndex;
        });
    };

    const handleMarkAsReview = () => {
        const question = questions[currentQuestionIndex];
        const questionId = question.id;

        let payload = answersMap[questionId];

        // If no answer, create a blank one
        if (!payload) {
            payload = {
                question_id: questionId,
                given_text_answer: null,
                given_option_ids: [],
                is_attempted: true,
                is_answered: false,
                marked_for_review: true,
                question_type: question.type,
            };
        } else {
            // Override with mark for review
            payload = {
                ...payload,
                marked_for_review: true,
                // is_answered: false, // As per your rule
            };
        }

        setAnswersMap((prev) => ({
            ...prev,
            [questionId]: payload,
        }));

        router.visit(route('exams.store-answer', { type: 'ongoing', exam: exam.id }), {
            method: 'post',
            data: payload,
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                setDirtyQuestions((prev) => {
                    const updated = new Set(prev);
                    updated.delete(questionId);
                    return updated;
                });
            },
            onError: (errors) => {
                console.error('Error marking for review:', errors);
            },
        });
    };

    const getAnswerStats = () => {
        let attempted = 0;
        let answered = 0;
        let markedForReview = 0;

        questions.forEach((question) => {
            const answer = answersMap[question.id];

            if (answer?.is_attempted) attempted++;
            if (answer?.is_answered && !answer?.marked_for_review) answered++;
            if (answer?.marked_for_review) markedForReview++;
        });

        const totalQuestions = questions.length;
        const notAttempted = totalQuestions - attempted;
        const notAnswered =
            totalQuestions - answered - markedForReview - notAttempted;

        return {
            attempted,
            notAttempted,
            answered,
            notAnswered,
            markedForReview,
        };
    };
    const renderQuestion = (question) => {
        switch (question.type) {
            case 'mcq':
                return (
                    <>
                        <MathRenderer
                            content={question.question}
                            className="text-base font-medium text-gray-500 sm:text-lg"
                        />

                        <div className="mt-4 space-y-4 sm:mt-5 lg:mt-6">
                            {question.options.map((option) => (
                                <div
                                    key={option.id}
                                    className="examp-slct-input relative"
                                >
                                    <input
                                        type="checkbox"
                                        id={`option-${option.id}`}
                                        name={`question-${question.id}`}
                                        className="absolute inset-0 h-full w-full"
                                        checked={
                                            !!answersMap[
                                                question.id
                                            ]?.given_option_ids?.includes(
                                                option.id,
                                            )
                                        }
                                        onChange={() =>
                                            handleAnswerChange(
                                                question,
                                                option.id,
                                            )
                                        }
                                        value={option.option}
                                    />
                                    <label
                                        htmlFor={`option-${option.id}`}
                                        className="mb-0"
                                    >
                                        <div className="flex gap-3">
                                            <div className="slct-label sm:text-baslg sm:text-xlg:leading-5 flex w-full items-start gap-3 rounded-lg border border-gray-50 px-4 py-3 text-[15px] font-medium *:font-normal sm:rounded-xl sm:py-[13px] md:rounded-xl">
                                                <div className="text-gray-400">
                                                    {String.fromCharCode(
                                                        65 + option.order - 1,
                                                    )}
                                                    .
                                                </div>
                                                <div className="text-gray-500">
                                                    {option.type === 'image' ? (
                                                        <img
                                                            src={
                                                                option.file_url
                                                            }
                                                            alt={`Option ${String.fromCharCode(65 + option.order - 1)}`}
                                                            className="max-w-[60%]"
                                                        />
                                                    ) : (
                                                        <MathRenderer
                                                            content={option.option}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            ))}
                        </div>
                    </>
                );
            case 'blanks':
                return (
                    <div>
                        <MathRenderer
                            content={question.question}
                            className="text-base font-medium text-gray-500 sm:text-lg"
                        />

                        <div className="mt-4 space-y-4 sm:mt-5 lg:mt-6">
                            <div>
                                <InputLabel
                                    htmlFor={`answer-${question.id}`}
                                    value="Answer"
                                />
                                <Textarea
                                    id={`answer-${question.id}`}
                                    name={`answer-${question.id}`}
                                    value={
                                        answersMap[question.id]
                                            ?.given_text_answer || ''
                                    }
                                    className="md:rounded-xlmt-1 mt-1 block h-auto max-h-[300px] min-h-[42px] w-full rounded-md border-gray-50 bg-white px-3 shadow-none !ring-0 placeholder:text-gray-300 focus:border-gray-50 disabled:border-gray-300 disabled:bg-gray-200 disabled:text-gray-600 dark:border-gray-700 md:min-h-[48px] md:!rounded-xl"
                                    autoComplete="username"
                                    placeholder="Write your answer here"
                                    onChange={(e) =>
                                        handleAnswerChange(
                                            question,
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError className="mt-2" />
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <AuthenticatedLayout showExamOnGoingFooter={true}>
            <Breadcrumb items={breadcrumbItems} className="mb-5 lg:mb-6" />
            <div className="">
                <div className="custom-container">
                    {/* <div className="pageheading my-4 md:my-5 lg:my-6">
                        <h1 className="text-xl font-bold text-gray-500 md:text-2xl">
                            {exam?.name}
                        </h1>
                    </div> */}
                    <div className="mb-6 flex h-auto flex-wrap gap-5 lg:mb-10 lg:flex-nowrap lg:gap-[24px] xl:mb-10">
                        <div className="w-full lg:w-7/12 xl:w-8/12">
                            <div className="flex h-full flex-col">
                                <TitleHeader
                                    exam={exam}
                                    currentQuestionIndex={currentQuestionIndex}
                                    modalType={modalType}
                                    setModalType={setModalType}
                                    setSubmitModal={setSubmitModal}
                                />

                                <div className="lg sm:text-xlrounded-2xl flex h-full flex-col overflow-hidden rounded-lg border border-gray-50 font-medium sm:rounded-xl md:rounded-xl">
                                    <div className="flex items-center justify-between gap-3 bg-gray-25 px-4 py-4 sm:py-5 mobile:flex-wrap">
                                        <div className="mobile:w-full">
                                            Question {currentQuestionIndex + 1}/
                                            {exam?.total_questions}
                                        </div>
                                        {answersMap[
                                            questions[currentQuestionIndex]?.id
                                        ]?.marked_for_review == 1 && (
                                            <div className="rounded-md border border-purple-300 bg-primary-extra-light px-2.5 py-2 text-center text-xs font-normal text-blue-400 mobile:w-full">
                                                Marked for Review
                                            </div>
                                        )}
                                    </div>
                                    <div className="px-4 py-4 sm:py-5 lg:py-6">
                                        {renderQuestion(
                                            questions[currentQuestionIndex],
                                        )}
                                    </div>
                                    <div className="mt-auto">
                                        <div className="flex flex-wrap justify-between border-t border-gray-50 px-4 py-4 sm:py-5 lg:py-6">
                                            {/* Previous Button */}
                                            <button
                                                type="button"
                                                onClick={handlePreviousQuestion}
                                                className={`group flex items-center gap-1.5 rounded-lg border border-transparent p-0 hover:bg-primary-extra-light sm:rounded-xl sm:px-5 sm:py-2.5 mobile:w-full mobile:justify-center ${
                                                    currentQuestionIndex === 0
                                                        ? 'invisible'
                                                        : ''
                                                }`}
                                            >
                                                <span className="icon-arrow-left-01 custom-icon text-base text-blue-400 sm:text-lg md:text-xl"></span>
                                                <p className="text-[15px] font-semibold text-blue-400 sm:text-base">
                                                    Previous
                                                </p>
                                            </button>

                                            {/* Center Actions */}
                                            <div className="flex flex-wrap gap-4 sm:gap-4 md:gap-5 lg:gap-6 mobile:contents mobile:space-y-3">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleMarkAsReview()
                                                    }
                                                    className="group flex items-center rounded-lg border border-green-500 px-4 py-1.5 hover:bg-green-500 sm:rounded-xl sm:px-5 sm:py-2.5 mobile:w-full mobile:justify-center"
                                                >
                                                    <p className="text-[15px] font-semibold text-green-500 group-hover:text-white sm:text-base">
                                                        Mark for Review
                                                    </p>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleClearResponse(
                                                            activeQuestion.id,
                                                            activeQuestion.type,
                                                        )
                                                    }
                                                    className="group flex items-center rounded-lg border border-green-500 px-4 py-1.5 hover:bg-green-500 sm:rounded-xl sm:px-5 sm:py-2.5 mobile:w-full mobile:justify-center"
                                                >
                                                    <p className="text-[15px] font-semibold text-green-500 group-hover:text-white sm:text-base">
                                                        Clear Response
                                                    </p>
                                                </button>
                                            </div>

                                            {/* Next Button */}
                                            <button
                                                type="button"
                                                onClick={handleNextQuestion}
                                                className={`group flex items-center gap-1.5 rounded-lg border border-transparent p-0 hover:bg-primary-extra-light sm:rounded-xl sm:px-5 sm:py-2.5 mobile:w-full mobile:justify-center ${
                                                    currentQuestionIndex ===
                                                    questions.length - 1
                                                        ? 'invisible'
                                                        : ''
                                                }`}
                                            >
                                                <p className="text-[15px] font-semibold text-blue-400 sm:text-base">
                                                    Next
                                                </p>
                                                <span className="icon-arrow-right-01 custom-icon text-base text-blue-400 sm:text-lg md:text-xl"></span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <QuestionSidebar
                            questions={questions}
                            setCurrentQuestionIndex={setCurrentQuestionIndex}
                            handleNextQuestion={handleNextQuestion}
                            setSubmitModal={setSubmitModal}
                            getAnswerStats={getAnswerStats}
                            answersMap={answersMap}
                        />
                    </div>

                    <div>
                        <ExamTimerModal
                            isOpen={modalType === 'timer'}
                            onClose={() => setModalType(null)}
                            timerAnimation={timerAnimation}
                            exam={exam}
                        />

                        <ExamPausedModal
                            isOpen={
                                modalType === 'paused' ||
                                modalType === 'offline'
                            }
                            onClose={() => setModalType(null)}
                        />

                        <ExamNotAuthenticatedModal
                            isOpen={modalType === 'not_authenticated'}
                            onClose={() => setModalType(null)}
                        />
                    </div>
                </div>
            </div>

            <SubmitExamModal
                ref={modalRef}
                isOpen={isModalOpen}
                title={
                    modalType === 'timeout'
                        ? 'Times Up! Please Submit Your Exam'
                        : 'Are You Sure You Want to Submit?'
                }
                message={
                    modalType === 'timeout'
                        ? 'You have run out of time for this exam. Your answers have not been submitted yet.'
                        : 'You can review your answers one last time before submitting.'
                }
                onClose={() => setSubmitModal(false)}
                showSummary={modalType !== 'timeout'}
                GoBackButton={modalType !== 'timeout'}
                submitButtonText="Submit"
                iconName={modalType === 'timeout' ? 'clock-05' : 'alert-02'}
                questions={questions}
                answersMap={answersMap}
                exam={exam}
                getAnswerStats={getAnswerStats}
            />

            <ExamModal
                isOpen={examModal}
                title={'Warning'}
                message={
                    'If you change the tab more than 3 times, the exam will be auto submitted. Are you sure you want to do this?'
                }
                onClose={() => setExamModal(false)}
                showSummary={false}
                GoBackButton={false}
                submitButtonText="Okay"
                iconName="alert-02"
            />
        </AuthenticatedLayout>
    );
}
