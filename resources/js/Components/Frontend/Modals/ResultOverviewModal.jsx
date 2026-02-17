import { Dialog, Transition } from '@headlessui/react';
import { Link } from '@inertiajs/react';
import { Fragment } from 'react';

const ResultOverviewModal = ({ isOpen, onClose, item }) => {
    const InfoItem = ({ label, value }) => (
        <>
            <div className="w-full md:flex md:w-auto md:gap-1.5">
                <div className="max-sm:text-sm text-sm text-zinc-600">
                    {label}
                </div>
                <div className="max-sm:text-sm text-sm text-slate-950">
                    {value}
                </div>
            </div>
        </>
    );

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
                    <div className="md: flex min-h-screen items-start justify-center px-4">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <Dialog.Panel className="panel my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark md:max-w-[800px]">
                                <div className="px-4 py-5 sm:py-6">
                                    <div className="mb-4 rounded-xl border border-gray-50 bg-primary-extra-light p-3 sm:p-4 lg:mb-4 lg:rounded-2xl">
                                        <div className="mb-0 flex flex-wrap items-center gap-[16px] md:flex-nowrap md:justify-between">
                                            <div>
                                                <div className="flex flex-wrap items-center gap-[12px] md:flex-nowrap">
                                                    <img
                                                        className="w-full max-w-[100px] rounded-lg border border-gray-50 object-cover sm:max-w-[120px] md:max-w-[132px] md:rounded-[10px] mobile:h-[200px] mobile:max-w-[100%]"
                                                        src={item?.exam_image}
                                                        alt="NEET LOGO"
                                                    />
                                                    <div className="w-full md:w-auto">
                                                        <span className="mb-0.5 block text-sm font-medium text-blue-400/80 sm:mb-1.5">
                                                            {
                                                                item?.exam_type
                                                                    ?.label
                                                            }
                                                        </span>
                                                        <p className="text-base font-bold sm:text-lg md:text-xl lg:text-2xl xl:text-[28px] xl:leading-[33px]">
                                                            {item?.exam_name}
                                                        </p>
                                                        <div className="max-sm:px-0 max-sm:py-1.5 mt-0.5 flex items-center px-0 py-0.5">
                                                            <div className="max-sm:flex-col max-sm:gap-1 max-sm:items-start flex flex-wrap items-center gap-2">
                                                                <InfoItem
                                                                    label="Date & Time:"
                                                                    value={
                                                                        item?.exam_date
                                                                    }
                                                                />

                                                                {/* Separator - Only visible if items are in a row */}
                                                                <div className="hidden h-1 w-1 rounded-full bg-zinc-300 md:block" />

                                                                <InfoItem
                                                                    label="Duration:"
                                                                    value={
                                                                        item?.exam_duration
                                                                    }
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex max-w-screen-md flex-col justify-center self-stretch rounded-2xl border border-solid border-gray-200 bg-stone-50 p-4">
                                        <div className="max-md:max-w-full flex w-full flex-wrap items-start gap-4 overflow-hidden rounded-2xl">
                                            <div className="flex h-[95px] w-[188px] shrink grow flex-col justify-center rounded-2xl bg-white p-4">
                                                <div className="flex w-full items-center gap-4">
                                                    <div className="my-auto flex flex-1 shrink basis-0 flex-col self-stretch">
                                                        <div className="mb-1 self-center text-lg font-semibold leading-none tracking-normal text-slate-950">
                                                            {
                                                                item?.correct_answers
                                                            }
                                                        </div>
                                                        <div className="text-center text-sm leading-4 text-zinc-600 opacity-80">
                                                            Correct
                                                            <br />
                                                            Answer
                                                        </div>
                                                    </div>
                                                    <span className="my-auto h-[40px] w-[1px] border border-gray-50"></span>
                                                    <div className="my-auto flex flex-1 shrink basis-0 flex-col self-stretch">
                                                        <div className="mb-1 self-center text-lg font-semibold leading-none tracking-normal text-slate-950">
                                                            {
                                                                item?.positive_marks
                                                            }
                                                        </div>
                                                        <div className="text-center text-sm leading-4 text-zinc-600 opacity-80">
                                                            Positive Marks
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex h-[95px] w-[187px] shrink grow items-center gap-4 rounded-2xl bg-white p-4">
                                                <div className="my-auto flex flex-1 shrink basis-0 flex-col self-stretch">
                                                    <div className="mb-1 self-center text-lg font-semibold leading-none tracking-normal text-slate-950">
                                                        {
                                                            item?.incorrect_answers
                                                        }
                                                    </div>
                                                    <div className="text-center text-sm leading-4 text-zinc-600 opacity-80">
                                                        Incorrect Answers
                                                    </div>
                                                </div>
                                                <span className="my-auto h-[40px] w-[1px] border border-gray-50"></span>
                                                <div className="my-auto flex flex-1 shrink basis-0 flex-col self-stretch">
                                                    <div className="mb-1 self-center text-lg font-semibold leading-none tracking-normal text-slate-950">
                                                        {item?.negative_marks}
                                                    </div>
                                                    <div className="text-center text-sm leading-4 text-zinc-600 opacity-80">
                                                        Negative Marks
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex h-[95px] w-[188px] shrink grow items-center gap-4 rounded-2xl bg-white p-4">
                                                <div className="my-auto flex flex-1 shrink basis-0 flex-col self-stretch">
                                                    <div className="mb-1 self-center text-lg font-semibold leading-none tracking-normal text-slate-950">
                                                        {item?.not_answered}
                                                    </div>
                                                    <div className="text-center text-sm leading-4 text-zinc-600 opacity-80">
                                                        Not Attempted
                                                    </div>
                                                </div>
                                                <span className="my-auto h-[40px] w-[1px] border border-gray-50"></span>
                                                <div className="my-auto flex flex-1 shrink basis-0 flex-col self-stretch">
                                                    <div className="mb-1 self-center text-lg font-semibold leading-none tracking-normal text-slate-950">
                                                        {
                                                            item?.not_attempted_marks
                                                        }
                                                    </div>
                                                    <div className="text-center text-sm leading-4 text-zinc-600 opacity-80">
                                                        Not Attempted
                                                        <br />
                                                        Marks
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex w-[188px] shrink grow items-start gap-4 rounded-2xl bg-violet-100 p-4">
                                                <div className="flex w-full flex-1 shrink basis-0 flex-col items-center">
                                                    <div className="mb-1 text-xl font-bold leading-tight text-slate-950 mobile:text-lg">
                                                        {item?.score}/
                                                        {item?.total_score}
                                                    </div>
                                                    <div className="text-base leading-none text-zinc-600 opacity-80">
                                                        Total Score
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex w-[187px] shrink grow items-start gap-4 whitespace-nowrap rounded-2xl bg-green-100 p-4">
                                                <div className="flex w-full flex-1 shrink basis-0 flex-col items-center">
                                                    <div className="mb-1 text-xl font-bold leading-tight text-slate-950 mobile:text-lg">
                                                        {item?.rank
                                                            ? `${item.rank}/${item.total_ranks}`
                                                            : '---'}
                                                    </div>
                                                    <div className="text-base leading-none text-zinc-600 opacity-80">
                                                        Rank
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex w-[188px] shrink grow items-start gap-4 whitespace-nowrap rounded-2xl bg-orange-50 p-4">
                                                <div className="flex w-full flex-1 shrink basis-0 flex-col items-center">
                                                    <div className="mb-1 text-xl font-bold leading-tight text-slate-950 mobile:text-lg">
                                                        {item?.percentage}%
                                                    </div>
                                                    <div className="text-base leading-none text-zinc-600 opacity-80">
                                                        Percentage
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="mt-5 flex flex-wrap justify-center gap-2 md:mt-8 md:flex-nowrap md:justify-between lg:mt-10">
                                        <button
                                            onClick={() => {
                                                if (item?.id) {
                                                    window.open(
                                                        route(
                                                            'score-card',
                                                            item?.id,
                                                        ),
                                                        '_blank',
                                                    );
                                                }
                                            }}
                                            type="button"
                                            className="group flex items-center gap-1.5 rounded-lg border border-transparent px-4 py-1.5 hover:bg-primary-extra-light sm:rounded-xl sm:px-5 sm:py-2.5 mobile:w-full mobile:justify-center"
                                        >
                                            <p className="text-[15px] font-semibold text-blue-400 sm:text-base">
                                                View Scorecard
                                            </p>
                                        </button>
                                        <div className="flex flex-wrap gap-4 sm:gap-4 md:gap-5 lg:gap-6">
                                            <button
                                                type="button"
                                                onClick={() => onClose()}
                                                className="flex items-center justify-center whitespace-nowrap rounded-lg border border-green-400 bg-white px-4 py-3 text-xs font-semibold text-green-400 hover:bg-green-400 hover:text-white sm:text-sm md:rounded-xl md:px-2.5 md:py-2 lg:px-5 lg:py-3 xl:px-[20px] mobile:py-2.5"
                                            >
                                                Go Back
                                            </button>
                                            {item?.id && (
                                                <Link
                                                    href={route(
                                                        'result-details',
                                                        {
                                                            examAttendee:
                                                                item.id,
                                                        },
                                                    )}
                                                    onClick={() => {
                                                        setTimeout(
                                                            () => onClose(),
                                                            100,
                                                        );
                                                    }}
                                                    className="broder-transparent flex items-center justify-center whitespace-nowrap rounded-lg border bg-blue-400 px-4 py-3 text-xs font-semibold text-white hover:bg-blue-300 sm:text-sm md:rounded-xl md:px-2.5 md:py-2 lg:px-5 lg:py-3 xl:px-[20px] mobile:py-2.5"
                                                >
                                                    View Solution
                                                </Link>
                                            )}
                                        </div>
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

export default ResultOverviewModal;
