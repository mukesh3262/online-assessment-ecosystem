import InputLabel from '@/Components/Admin/Form/InputLabel';
import Breadcrumb from '@/Components/Frontend/Breadcrumb/Breadcrumb';
import InputError from '@/Components/Frontend/Form/InputError';
import MathRenderer from '@/Components/Frontend/MathRenderer';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { Textarea } from '@headlessui/react';
import { useEffect, useState } from 'react';
import QuestionSidebar from '../Exams/Partials/QuestionSidebar';

export default function Solution({ exam, questions, answers, examAttendeeId }) {
    const breadcrumbItems = [
        { label: 'Result and Ranks', href: route('result-and-rank') },
        { label: exam?.name },
    ];

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [isModalOpen, setSubmitModal] = useState(false);
    const [activeQuestion, setActiveQuestion] = useState({
        id: questions[0]?.id, // Default to the first question
        type: questions[0]?.type, // Default to the first question's type
    });

    const [answersMap, setAnswersMap] = useState(answers || {});
    const [currentAnswer, setCurrentAnswer] = useState(null);

    useEffect(() => {
        if (questions.length > 0) {
            const current = questions[currentQuestionIndex];
            setActiveQuestion({
                id: current?.id,
                type: current?.type,
            });

            let answer_status = 'Not Attempted';
            let answer_class = 'text-gray-500';

            if (answers[current?.id]?.is_correct) {
                answer_status = 'Correct Answered';
                answer_class = 'text-green-400';
            } else if (
                !answers[current?.id]?.is_correct &&
                answers[current?.id]?.is_answered
            ) {
                answer_status = 'Wrong Answered';
                answer_class = 'text-red-400';
            } else if (
                !answers[current?.id]?.is_answered &&
                answers[current?.id]?.is_attempted
            ) {
                answer_status = 'Not Answered';
                answer_class = 'text-red-400';
            }

            setCurrentAnswer({
                ...answers[current?.id],
                type: current?.type,
                not_attempt_marks: exam?.is_marking_by_exam
                    ? exam?.not_attempted_marks
                    : current?.not_attempted_marks,
                answer_status,
                answer_class,
            });
        }

        // Removed manual MathJax rendering - now handled by MathRenderer component
    }, [currentQuestionIndex, questions]);

    const handleNextQuestion = () => {
        goToNextQuestion();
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

    const getAnswerStats = () => {
        let attempted = 0;
        let answered = 0;
        // let markedForReview = 0;

        questions.forEach((question) => {
            const answer = answersMap[question.id];

            if (answer?.is_attempted) attempted++;
            if (
                answer?.is_answered ||
                (answer?.is_correct && answer?.marked_for_review)
            )
                answered++;
            // if (answer?.marked_for_review) markedForReview++;
        });

        const totalQuestions = questions.length;
        const notAttempted = totalQuestions - attempted;
        const notAnswered = totalQuestions - answered - notAttempted;

        return {
            attempted,
            notAttempted,
            answered,
            notAnswered,
            // markedForReview,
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
                                    className={
                                        answers[
                                            option.question_id
                                        ]?.given_option_ids?.includes(option.id)
                                            ? option.is_correct == 1
                                                ? 'slct-label sm:text-baslg sm:text-xlg:leading-5 flex w-full items-center gap-3 rounded-lg border-[2px] border-purple-500 px-4 py-3 text-[15px] font-medium *:font-normal sm:rounded-xl sm:py-[6px] md:rounded-xl'
                                                : 'slct-label sm:text-baslg sm:text-xlg:leading-5 flex w-full items-center gap-3 rounded-lg border-[2px] border-red-500 px-4 py-3 text-[15px] font-medium *:font-normal sm:rounded-xl sm:py-[6px] md:rounded-xl'
                                            : option.is_correct == 1
                                              ? 'slct-label sm:text-baslg sm:text-xlg:leading-5 flex w-full items-center gap-3 rounded-lg border-[2px] border-green-500 px-4 py-3 text-[15px] font-medium *:font-normal sm:rounded-xl sm:py-[6px] md:rounded-xl'
                                              : 'slct-label flex w-full items-start gap-3 rounded-lg border border-gray-50 px-4 py-3 text-[15px] *:font-normal sm:rounded-xl sm:py-[13px] sm:text-base lg:leading-5'
                                    }
                                >
                                    <div className="flex text-gray-500">
                                        <div className="mr-2 text-gray-400 md:mr-3">
                                            {String.fromCharCode(
                                                65 + option.order - 1,
                                            )}
                                            .
                                        </div>
                                        <MathRenderer
                                            content={option.option}
                                        />
                                    </div>

                                    {(option.is_correct == 1 ||
                                        (answers[
                                            option.question_id
                                        ]?.given_option_ids?.includes(
                                            option.id,
                                        ) &&
                                            !option.is_correct)) && (
                                        <span
                                            className={`custom-icon ms-auto self-start text-xl sm:text-[22px] md:text-2xl ${
                                                option.is_correct == 1
                                                    ? 'icon-checkmark-circle-02-filled'
                                                    : 'icon-wrong-circle-02-filled'
                                            }`}
                                        ></span>
                                    )}
                                </div>
                            ))}

                            <div className="mt-6 flex w-full justify-between text-sm sm:text-base">
                                {/* Selected Answer - Left */}
                                <div className="flex items-center gap-2">
                                    <span className="h-5 w-5 rounded bg-purple-500 sm:h-6 sm:w-6"></span>
                                    <p>Selected Answer</p>
                                </div>

                                {/* Correct Answer - Center */}
                                <div className="flex items-center gap-2">
                                    <span className="h-5 w-5 rounded bg-green-500 sm:h-6 sm:w-6"></span>
                                    <p>Correct Answer</p>
                                </div>

                                {/* Wrong Answer - Right */}
                                <div className="flex items-center gap-2">
                                    <span className="h-5 w-5 rounded bg-red-500 sm:h-6 sm:w-6"></span>
                                    <p>Wrong Answer</p>
                                </div>
                            </div>
                        </div>

                        {/* {question?.solution && (
                            <div className="mt-5 border-t border-gray-50 pt-4 sm:mt-6 sm:pt-5 md:mt-8 md:pt-6 lg:mt-9">
                                <div className="mb-3 text-base font-bold text-gray-500 sm:mb-4 sm:text-lg md:text-xl">
                                    Solution:
                                </div>
                                <MathJax>
                                    <div
                                        className="text-[15px] font-normal text-gray-400 sm:text-base"
                                        dangerouslySetInnerHTML={{
                                            __html: question?.solution,
                                        }}
                                    ></div>
                                </MathJax>
                            </div>
                        )} */}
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
                                    readOnly
                                />
                                <InputError className="mt-2" />
                            </div>
                        </div>
                        <div className="mt-5 border-t border-gray-50 pt-4 sm:mt-6 sm:pt-5 md:mt-8 md:pt-6 lg:mt-9">
                            <div className="mb-3 text-base font-bold text-gray-500 sm:mb-4 sm:text-lg md:text-xl">
                                Correct Answer:
                            </div>
                            <MathRenderer
                                content={question?.answer?.answer}
                                className="text-[15px] font-normal text-gray-400 sm:text-base"
                            />
                        </div>
                        {/* {question?.solution && (
                            <div className="mt-5 border-t border-gray-50 pt-4 sm:mt-6 sm:pt-5 md:mt-8 md:pt-6 lg:mt-9">
                                <div className="mb-3 text-base font-bold text-gray-500 sm:mb-4 sm:text-lg md:text-xl">
                                    Solution:
                                </div>
                                <MathJax>
                                    <div
                                        className="text-[15px] font-normal text-gray-400 sm:text-base"
                                        dangerouslySetInnerHTML={{
                                            __html: question?.solution,
                                        }}
                                    ></div>
                                </MathJax>
                            </div>
                        )} */}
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
                    <div className="pageheading my-4 md:my-5 lg:my-6">
                        <h1 className="text-xl font-bold text-gray-500 md:text-2xl">
                            {exam?.name}
                        </h1>
                    </div>
                    <div className="mb-6 flex h-auto flex-wrap gap-5 lg:mb-10 lg:flex-nowrap lg:gap-[24px] xl:mb-10">
                        <div className="w-full lg:w-7/12 xl:w-8/12">
                            <div className="flex h-full flex-col">
                                <div className="lg sm:text-xlrounded-2xl flex h-full flex-col overflow-hidden rounded-lg border border-gray-50 font-medium sm:rounded-xl md:rounded-xl">
                                    <div className="flex items-center justify-between gap-3 bg-gray-25 px-4 py-4 sm:py-5 mobile:flex-wrap">
                                        <div className="mobile:w-full">
                                            Question {currentQuestionIndex + 1}/
                                            {exam?.total_questions}
                                        </div>

                                        <div className="flex flex-wrap gap-2 text-xs font-medium text-red-400 mobile:w-full">
                                            <span
                                                className={
                                                    currentAnswer?.answer_class
                                                }
                                            >
                                                {currentAnswer?.answer_status}
                                            </span>
                                            <span className="text-gray-500">
                                                ·
                                            </span>
                                            <span className="text-gray-500">
                                                {currentAnswer?.type == 'mcq'
                                                    ? 'MCQs'
                                                    : 'Blanks'}
                                            </span>
                                            <span className="text-gray-500">
                                                ·
                                            </span>
                                            <span className="text-gray-500">
                                                {!currentAnswer?.time_spent
                                                    ? '0s'
                                                    : currentAnswer?.time_spent >
                                                        60
                                                      ? `${Math.floor(currentAnswer?.time_spent / 60)}m ${currentAnswer?.time_spent % 60}s`
                                                      : `${currentAnswer?.time_spent}s`}
                                            </span>
                                            <span className="text-gray-500">
                                                ·
                                            </span>
                                            <span className="text-gray-500">
                                                {currentAnswer?.marks_obtained ??
                                                    currentAnswer?.not_attempt_marks}{' '}
                                                Marks
                                            </span>
                                        </div>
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
                                                className={`group flex items-center gap-1.5 rounded-lg border border-transparent !p-0 hover:bg-primary-extra-light sm:rounded-xl sm:px-5 sm:py-2.5 mobile:w-full mobile:justify-center ${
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

                                            {/* Next Button */}
                                            <button
                                                type="button"
                                                onClick={handleNextQuestion}
                                                className={`group flex items-center gap-1.5 rounded-lg border border-transparent !p-0 hover:bg-primary-extra-light sm:rounded-xl sm:px-5 sm:py-2.5 mobile:w-full mobile:justify-center ${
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
                            examAttendeeId={examAttendeeId}
                        />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
