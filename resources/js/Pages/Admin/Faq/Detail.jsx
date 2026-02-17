import Breadcrumb from '@/Components/Admin/Breadcrumb';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { processDate } from '@/utils/admin/dateUtils';
import { Head } from '@inertiajs/react';

export default function FaqDetail({
    auth,
    faq: { data: faq },
    success,
    error,
    uuid,
}) {
    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="FAQ Detail" />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.faqs.index'),
                        label: 'FAQs',
                    },
                    { label: 'Detail' },
                ]}
            />

            <div className="pt-5">
                <div className="grid grid-cols-1 gap-5 text-center md:grid-cols-1">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                FAQ Information
                            </h5>
                        </div>

                        <div className="mb-5">
                            <div>
                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-start justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Question
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {faq?.question}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Added Date & Time
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {processDate(faq?.created_at)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Answer
                                        </h6>
                                    </div>
                                    <div className="flex items-center justify-between py-2">
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p
                                                className="font-semibold"
                                                dangerouslySetInnerHTML={{
                                                    __html: faq?.answer,
                                                }}
                                            ></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
