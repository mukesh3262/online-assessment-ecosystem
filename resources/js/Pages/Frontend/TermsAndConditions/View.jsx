import AuthenticatedLayout from '@/Layouts/Frontend/AuthenticatedLayout';

export default function View({ data }) {
    return (
        <AuthenticatedLayout>
            <div className="my-6 sm:my-8 md:my-10 lg:pt-5">
                <div className="custom-container">
                    <div className="">
                        <div className="cmn-heading mb-5 text-center lg:mb-6">
                            <h2 className="mb-1.5 text-xl font-bold sm:mb-3 sm:text-2xl md:text-3xl lg:text-4xl lg:leading-[42px]">
                                Terms & Conditions
                            </h2>
                            <span className="mb-0 block text-base font-normal text-gray-400">
                                Last update:{' '}
                                {new Intl.DateTimeFormat('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: '2-digit',
                                }).format(new Date(data?.updated_at))}
                            </span>
                        </div>
                        <div className="rounded-lg p-5 shadow-custom2 md:rounded-xl lg:rounded-2xl lg:p-6">
                            <div
                                dangerouslySetInnerHTML={{
                                    __html: data?.content,
                                }}
                            />
                        </div>
                    </div>

                    <div></div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
