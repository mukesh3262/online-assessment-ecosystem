import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import CKEditor5 from '@/Components/Admin/CKEditor5/Index';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function FaqAddEdit({
    auth,
    faq: { data: faq } = {},
    success,
    error,
    uuid,
}) {
    const { data, setData, post, patch, errors, processing } = useForm({
        id: faq?.id ?? '',
        question: faq?.question ?? '',
        answer: faq?.answer ?? '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        if (faq?.id) {
            patch(route('admin.faqs.update', faq?.id));
        } else {
            post(route('admin.faqs.store'));
        }
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title={`FAQs ${faq?.id ? 'Edit' : 'Add'}`} />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.faqs.index'),
                        label: 'FAQs',
                    },
                    { label: faq?.id ? 'Edit' : 'Add' },
                ]}
            />

            <div className="pt-5">
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            FAQs {faq?.id ? 'Edit' : 'Add'}
                        </h5>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* Question */}
                            <div className="mb-3">
                                <InputLabel
                                    htmlFor="question"
                                    value="Question"
                                    required
                                />

                                <TextInput
                                    id="question"
                                    name="question"
                                    value={data.question}
                                    placeholder="Enter Question"
                                    isFocused={true}
                                    onChange={(e) =>
                                        setData('question', e.target.value)
                                    }
                                />

                                <InputError
                                    message={errors.question}
                                    className="mt-2"
                                />
                            </div>
                        </div>

                        {/* Answer */}
                        <div className="mb-3">
                            <InputLabel
                                htmlFor="answer"
                                value="Answer"
                                required
                            />

                            <CKEditor5
                                value={data?.answer}
                                onEditorChange={(value) =>
                                    setData('answer', value)
                                }
                            />

                            <InputError
                                message={errors.answer}
                                className="mt-2"
                            />
                        </div>

                        <div className="!mt-6 flex items-center justify-end gap-3">
                            <LinkButton href={route('admin.faqs.index')}>
                                Cancel
                            </LinkButton>

                            <PrimaryButton disabled={processing}>
                                Save
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
