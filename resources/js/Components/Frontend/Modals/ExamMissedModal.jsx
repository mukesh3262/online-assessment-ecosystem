import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';

const ExamMissedModal = ({
    isOpen,
    onClose,
    title,
    message,
    showSummary = false,
    GoBackButton = false,
    submitButtonText,
    iconName,
}) => {
    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" open={isOpen} onClose={onClose} static>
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
                                            onClick={onClose}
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
};

export default ExamMissedModal;
