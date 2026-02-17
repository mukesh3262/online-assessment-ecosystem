import Breadcrumb from '@/Components/Frontend/Breadcrumb/Breadcrumb';
import ExamModal from '@/Components/Frontend/Modals/ExamMissedModal';
import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';
import { Dialog, Transition } from '@headlessui/react';
import { Link, router } from '@inertiajs/react';
import { Fragment, useEffect, useState } from 'react';
import AnimateHeight from 'react-animate-height';

export default function Details({
    auth,
    currentPageType,
    exam,
    FAQs,
    modelType,
}) {
    const breadcrumbItems = [
        {
            label: `${currentPageType.charAt(0).toUpperCase()}${currentPageType.slice(1)} Exam`,
            href: route('exams.index', { type: 'upcoming' }),
        },
        { label: exam?.name },
    ];

    const [active, setActive] = useState('0');
    const [startExamModal, setStartExamModal] = useState(false);
    const [examModal, setExamModal] = useState(false);
    const [modalType, setModalType] = useState(modelType);

    const togglePara = (value) => {
        setActive((oldValue) => (oldValue === value ? '' : value));
    };

    const startExam = () => {
        const now = new Date();
        const examStartTime = new Date(exam?.start_date_time); // assume this is local
        const examEndTime = new Date(exam?.end_date_time); // assume this is local

        if (now >= examEndTime) {
            setExamModal(true);
            setModalType('missed');
        } else if (now < examStartTime) {
            setExamModal(true);
            setModalType('not_started');
        } else {
            setStartExamModal(true);
        }
    };
    const [showStartTestBtn, setShowStartTestBtn] = useState(true);

    useEffect(() => {
        if (modelType === 'exam_not_assigned') {
            setExamModal(true);
        }

        const now = new Date();
        const examEndTime = new Date(exam?.end_date_time).toISOString();

        if (now >= examEndTime) {
            // setShowStartTestBtn(false); // UnComment for realtime testing for hide the start test button.
        }
    }, [exam, modelType]);

    return (
        <AuthenticatedLayout>
            <Breadcrumb items={breadcrumbItems} className="mb-5 lg:mb-6" />
            <div className="">
                <div className="custom-container">
                    <div className="mb-6 flex flex-wrap gap-5 lg:mb-10 lg:flex-nowrap lg:gap-[24px] xl:mb-10">
                        <div className="w-full lg:w-7/12 xl:w-8/12">
                            <div className="mb-4 rounded-xl border border-gray-50 bg-primary-extra-light p-3 sm:p-4 lg:mb-6 lg:rounded-2xl">
                                <div className="mb-4 flex flex-wrap items-center gap-[16px] sm:mb-5 md:mb-6 md:flex-nowrap md:justify-between">
                                    <div>
                                        <div className="flex items-center gap-[12px]">
                                            <img
                                                className="w-full max-w-[100px] rounded-lg border border-gray-50 sm:max-w-[120px] md:max-w-[132px] md:rounded-[10px]"
                                                src={exam?.attachment_url}
                                                alt="NEET LOGO"
                                            />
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
                                    {showStartTestBtn && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (auth.user == null) {
                                                    router.get(route('login'));
                                                } else {
                                                    startExam();
                                                }
                                            }}
                                            className="ms-auto flex w-full items-center justify-center whitespace-nowrap rounded-md bg-blue-400 px-2 py-2.5 text-xs font-semibold text-white hover:bg-blue-300 sm:w-auto sm:text-base md:rounded-xl md:px-5 md:py-3 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                                        >
                                            Start Test
                                        </button>
                                    )}
                                </div>
                                <div>
                                    <h5 className="mb-0.5 text-base font-semibold text-gray-500 sm:mb-1.5 sm:text-lg">
                                        Overview of Exam:
                                    </h5>
                                    <p
                                        className="prose text-[15px] font-normal text-gray-400 sm:text-base sm:leading-[26px]"
                                        dangerouslySetInnerHTML={{
                                            __html: exam?.overview,
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="mb-5 border-b border-gray-100 pb-4 md:mb-6 md:pb-5">
                                <div className="mb-3 sm:mb-3">
                                    <h3 className="mb-0.5 text-xl font-bold text-gray-500 sm:mb-1.5 sm:text-2xl lg:text-[28px] lg:leading-[33px]">
                                        Exam Instructions:
                                    </h3>
                                    <p className="text-base font-normal text-gray-400">
                                        Please read these instructions carefully
                                        before starting the exam.
                                    </p>
                                </div>

                                <div
                                    className="prose text-base font-normal text-gray-400"
                                    dangerouslySetInnerHTML={{
                                        __html: exam?.instructions,
                                    }}
                                />
                            </div>

                            <div>
                                <div className="mb-0.5 text-xl font-bold text-gray-500 sm:mb-1.5 sm:mb-3 sm:text-2xl lg:text-[28px] lg:leading-[33px]">
                                    FAQs:
                                </div>
                                <div>
                                    <div className="">
                                        <div className="space-y-2 font-semibold sm:space-y-3 md:space-y-4 lg:space-y-6">
                                            {FAQs.map((faq, index) => (
                                                <div key={index} className="">
                                                    <button
                                                        type="button"
                                                        className={`flex w-full items-center gap-3 rounded-lg border border-gray-50 px-2.5 py-2 text-left text-[15px] font-medium text-gray-500 sm:px-3 sm:py-2.5 sm:text-lg md:px-4 md:py-3 lg:rounded-xl`}
                                                        onClick={() =>
                                                            togglePara(
                                                                index.toString(),
                                                            )
                                                        }
                                                    >
                                                        {faq?.question}
                                                        <span
                                                            className={`${
                                                                active ===
                                                                index.toString()
                                                                    ? 'icon-arrow-up-01'
                                                                    : 'icon-arrow-down-01'
                                                            } custom-icon ms-auto text-lg text-gray-400 sm:text-xl md:text-2xl`}
                                                        ></span>
                                                    </button>
                                                    <div>
                                                        <AnimateHeight
                                                            duration={300}
                                                            height={
                                                                active ===
                                                                index.toString()
                                                                    ? 'auto'
                                                                    : 0
                                                            }
                                                        >
                                                            <div
                                                                className="px-4 pb-4 pt-3 text-[15px] font-normal text-gray-500 sm:px-5 sm:text-base lg:px-6 lg:leading-[26px]"
                                                                dangerouslySetInnerHTML={{
                                                                    __html: faq?.answer,
                                                                }}
                                                            />
                                                        </AnimateHeight>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="w-full lg:w-5/12 xl:w-4/12">
                            <div className="rounded-xl border border-gray-50 bg-white px-4 py-5 shadow-custom6 md:rounded-2xl lg:sticky lg:top-[150px] lg:mb-4 lg:mb-5 lg:rounded-[20px]">
                                <div className='relative mb-4 pb-2 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-[40px] after:bg-blue-400 after:content-[""]'>
                                    Exam Details
                                </div>
                                <div className="divide-y divide-gray-50">
                                    <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            Type
                                        </p>
                                        <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                            {exam?.type.label}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            Date
                                        </p>
                                        <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                            {exam?.start_date}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            Exam Timing
                                        </p>
                                        <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                            {exam?.exam_time}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            Duration
                                        </p>
                                        <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                            {exam?.duration}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            Total Questions
                                        </p>
                                        <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                            {exam?.total_questions}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            Total Marks
                                        </p>
                                        <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                            {exam?.total_marks}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                            Negative Marking
                                        </p>
                                        <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                            {exam?.has_negative_marking
                                                ? 'Yes'
                                                : 'No'}
                                        </span>
                                    </div>
                                    {exam?.is_marking_by_exam == '1' && (
                                        <>
                                            {exam?.positive_marks != null && (
                                                <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                                    <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                        Marks for Correct Answer
                                                    </p>
                                                    <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                                        {exam?.positive_marks}
                                                    </span>
                                                </div>
                                            )}

                                            {exam?.negative_marks != null &&
                                                exam?.negative_marks != 0 && (
                                                    <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                            Negative Marks
                                                        </p>
                                                        <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                                            {
                                                                exam?.negative_marks
                                                            }
                                                        </span>
                                                    </div>
                                                )}

                                            {exam?.not_attempted_marks !=
                                                null && (
                                                <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                                    <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                        Marks for Not Attempted
                                                    </p>
                                                    <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                                        {
                                                            exam?.not_attempted_marks
                                                        }
                                                    </span>
                                                </div>
                                            )}
                                        </>
                                    )}
                                    {exam?.subjects?.length > 0 && (
                                        <div className="flex items-center justify-between gap-3 py-3 last:pb-0 sm:py-4">
                                            <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                                                Subjects
                                            </p>
                                            <span className="text-right text-[15px] font-normal text-gray-500 sm:text-base">
                                                {exam?.subjects}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="mb-6 rounded-2xl bg-primary-extra-light px-4 py-5 text-center shadow-custom7 sm:rounded-3xl sm:py-6 md:py-8 lg:mb-10 lg:rounded-3xl lg:py-10 xl:mb-10 xl:rounded-[32px]">
                        <h6 className="mb-1 text-lg font-bold text-gray-500 sm:mb-3 sm:text-xl md:text-2xl lg:text-3xl lg:leading-[42px] xl:text-[36px]">
                            Still Have Questions?
                        </h6>
                        <p className="text-[15px] font-normal text-gray-400 sm:text-base">
                            We're here to help! Contact our support team for any
                            questions or assistance you may need.
                        </p>
                        <Link href={route('contact-us.index')}>
                            <button
                                type="button"
                                className="mx-auto mt-5 flex w-full items-center justify-center whitespace-nowrap rounded-md bg-blue-400 px-2 py-2.5 text-xs font-semibold text-white hover:bg-blue-300 sm:mt-5 sm:w-auto sm:px-5 sm:text-base md:mt-8 md:rounded-xl md:px-5 md:py-3 lg:mt-10 lg:px-6 lg:py-3.5 xl:px-[32px] xl:py-3.5"
                            >
                                Get in touch
                            </button>
                        </Link>
                    </div>
                </div>
            </div>

            <Transition appear show={startExamModal} as={Fragment}>
                <Dialog
                    as="div"
                    open={startExamModal}
                    onClose={() => setStartExamModal(false)}
                >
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
                                        <div className="mx-auto mb-1.5 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 sm:mb-4 md:h-[60px] md:w-[60px]">
                                            <span className="icon-heroicons-outline:academic-cap custom-icon text-xl text-blue-500 md:text-2xl lg:text-[30px]"></span>
                                        </div>

                                        <div className="pb-3.5 text-center text-white-dark">
                                            <h6 className="text-base font-bold text-gray-700 sm:text-lg md:text-xl">
                                                Ready to Begin Your Exam?
                                            </h6>
                                            <p className="text-[15px] text-gray-500 sm:text-base">
                                                Please ensure a stable internet
                                                connection and avoid refreshing
                                                the page during the exam.
                                            </p>
                                        </div>

                                        <div className="mt-4">
                                            <p className="mb-2 text-sm font-semibold text-gray-600">
                                                Before you start:
                                            </p>
                                            <ul className="list-disc space-y-1 pl-5 text-sm text-gray-500">
                                                <li>
                                                    Have your ID ready if
                                                    required.
                                                </li>
                                                <li>
                                                    Ensure your environment is
                                                    quiet and distraction-free.
                                                </li>
                                                <li>
                                                    Do not open any other tabs
                                                    or windows during the exam.
                                                </li>
                                            </ul>
                                        </div>

                                        <div className="mt-6 flex items-center justify-center gap-[16px] sm:mt-7 md:mt-8 lg:mt-10">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setStartExamModal(false)
                                                }
                                                className="flex items-center justify-center whitespace-nowrap rounded-lg border border-gray-400 bg-white px-4 py-3 text-xs font-semibold text-gray-600 hover:bg-gray-100 sm:text-sm md:rounded-xl md:px-2.5 md:py-2 lg:px-5 lg:py-3 xl:px-[20px] mobile:py-2.5"
                                            >
                                                Cancel
                                            </button>
                                            <Link
                                                href={route('exams.attempt', {
                                                    type: 'ongoing',
                                                    exam: exam.id,
                                                })}
                                            >
                                                <button
                                                    type="button"
                                                    className="broder-transparent flex items-center justify-center whitespace-nowrap rounded-lg border bg-green-500 px-4 py-3 text-xs font-semibold text-white hover:bg-green-600 sm:text-sm md:rounded-xl md:px-2.5 md:py-2 lg:px-5 lg:py-3 xl:px-[20px] mobile:py-2.5"
                                                >
                                                    Start Exam
                                                </button>
                                            </Link>
                                        </div>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </Dialog>
            </Transition>

            <ExamModal
                isOpen={examModal}
                title={
                    modalType === 'missed'
                        ? 'Exam Not Attempted'
                        : modalType === 'exam_not_assigned'
                          ? 'Exam Not Assigned'
                          : modalType === 'not_started'
                            ? 'Exam Not Started'
                            : 'Unexpected Error'
                }
                message={
                    modalType === 'missed'
                        ? 'You missed this exam. Please attend scheduled exams on time to maximize your learning.'
                        : modalType === 'exam_not_assigned'
                          ? 'You are not assigned to this exam. Please contact your administrator or check back later.'
                          : modalType === 'not_started'
                            ? 'The exam has not started yet. Please wait until the scheduled time.'
                            : 'An unexpected issue occurred. Please try again later.'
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
