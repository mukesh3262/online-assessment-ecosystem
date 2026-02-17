import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';

import { useState } from 'react';
import AnimateHeight from 'react-animate-height';

export default function View({ FAQs }) {
    const [active, setActive] = useState('0');

    const togglePara = (value) => {
        setActive((oldValue) => (oldValue === value ? '' : value));
    };

    return (
        <AuthenticatedLayout>
            <div className="my-6 sm:my-8 md:my-10 lg:pt-5">
                <div className="custom-container">
                    <div className="mx-auto lg:w-8/12">
                        <div className="cmn-heading text-center">
                            <span className="mb-1 block text-base font-semibold text-green-900 sm:mb-2">
                                Why Choose Us?
                            </span>
                            <h2 className="mb-5 text-lg font-bold sm:text-2xl md:text-3xl lg:mb-6 lg:text-4xl lg:leading-[42px]">
                                Why Students and Institutions Trust Us
                            </h2>
                        </div>
                    </div>
                    <div>
                        <div className="">
                            <div className="space-y-2 font-semibold sm:space-y-3 md:space-y-4 lg:space-y-6">
                                {FAQs.map((faq, index) => (
                                    <div
                                        key={index}
                                        className="overflow-hidden rounded-lg border border-gray-50 lg:rounded-xl"
                                    >
                                        <button
                                            type="button"
                                            className={`flex w-full items-center gap-3 rounded-none px-2.5 py-2 text-left text-[15px] font-medium text-gray-500 outline-none sm:px-3 sm:py-2.5 sm:text-lg md:px-4 md:py-3`}
                                            onClick={() =>
                                                togglePara(index.toString())
                                            }
                                        >
                                            {faq?.question}
                                            <span
                                                className={`${
                                                    active === index.toString()
                                                        ? 'icon-arrow-up-01'
                                                        : 'icon-arrow-down-01'
                                                } custom-icon ms-auto text-lg text-gray-400 sm:text-xl md:text-2xl`}
                                            ></span>
                                        </button>
                                        <div>
                                            <AnimateHeight
                                                duration={300}
                                                height={
                                                    active === index.toString()
                                                        ? 'auto'
                                                        : 0
                                                }
                                            >
                                                <div
                                                    className="border-t border-gray-50 px-4 pb-4 pt-3 text-[15px] font-normal text-gray-500 sm:px-5 sm:text-base lg:px-6 lg:leading-[26px]"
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
                    <div></div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
