import Breadcrumb from '@/Components/Admin/Breadcrumb';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import Switch from '@/Components/Admin/CustomTable/Partials/Switch';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import MathRenderer from '@/Components/Frontend/MathRenderer';
import Modal from '@/Components/Admin/Modals/Modal';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { sweetAlert } from '@/helpers/sweet-alert';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { processDate } from '@/utils/admin/dateUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import QuestionPreview from './Partials/QuestionPreview';

export default function QuestionDetail({
    auth,
    question: { data: question },
    navigation,
    success,
    error,
    uuid,
}) {
    const { theme } = useSelector((state) => state.themeConfig);
    const [showRejectionModal, setShowRejectionModal] = useState(false);

    const { data, setData, post, errors, processing, clearErrors, reset } =
        useForm({
            id: question?.id ?? '',
            status: question?.status?.value ?? '',
            rejection_reason: question?.rejection_reason ?? null,
        });

    const VerificationStatusclasses = {
        pending: 'bg-amber-100 text-amber-600',
        approved: 'bg-green-100 text-green-600',
        rejected: 'bg-red-100 text-red-600',
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyPress = (e) => {
            // Only handle if no input/textarea is focused
            if (document.activeElement.tagName === 'INPUT' || 
                document.activeElement.tagName === 'TEXTAREA') {
                return;
            }
            
            if (e.key === 'ArrowLeft' && navigation?.previous) {
                router.visit(route('admin.questions.show', navigation.previous.uuid));
            } else if (e.key === 'ArrowRight' && navigation?.next) {
                router.visit(route('admin.questions.show', navigation.next.uuid));
            } else if (e.key === 'Escape' || e.key === 'Backspace') {
                router.visit(route('admin.questions.index'));
            }
        };

        document.addEventListener('keydown', handleKeyPress);
        return () => document.removeEventListener('keydown', handleKeyPress);
    }, [navigation]);

    const closeModal = () => {
        setShowRejectionModal(false);

        clearErrors();
        reset();
    };

    const handleApprove = (e) => {
        e.preventDefault();

        sweetAlert(
            false,
            {
                title: 'Are you sure you want to approve this question?',
                confirmButtonText: 'Yes, Approve',
                cancelButtonText: 'No, Keep',
                preConfirm: async () => {
                    router.post(
                        route(
                            'admin.questions.change-verification-status',
                            data?.id,
                        ),
                        {
                            status: 'approved',
                        },
                        {
                            preserveScroll: true,
                        },
                    );
                },
            },
            theme,
        );
    };

    const handleReject = (e) => {
        e.preventDefault();
        setData('status', 'rejected');
        setShowRejectionModal(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        post(route('admin.questions.change-verification-status', data?.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowRejectionModal(false);
            },
        });
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title="Question Detail" />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.questions.index'),
                        label: 'Questions',
                    },
                    { label: 'Detail' },
                ]}
            />

            <div className="pt-5">
                <div className="grid grid-cols-1 gap-5 text-center md:grid-cols-1">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <h5 className="text-lg font-semibold dark:text-white-light">
                                    Question Information
                                </h5>
                                
                                {/* Navigation Controls */}
                                <div className="flex items-center gap-2">
                                    {navigation?.previous && (
                                        <Link
                                            href={route('admin.questions.show', navigation.previous.uuid)}
                                            className="btn btn-outline-primary btn-sm"
                                            title={`Previous: ${navigation.previous.code} - ${navigation.previous.question}`}
                                        >
                                            <FontAwesomeIcon icon="fas fa-chevron-left" className="mr-1" />
                                            Previous
                                        </Link>
                                    )}
                                    
                                    {navigation?.next && (
                                        <Link
                                            href={route('admin.questions.show', navigation.next.uuid)}
                                            className="btn btn-outline-primary btn-sm"
                                            title={`Next: ${navigation.next.code} - ${navigation.next.question}`}
                                        >
                                            Next
                                            <FontAwesomeIcon icon="fas fa-chevron-right" className="ml-1" />
                                        </Link>
                                    )}
                                </div>
                            </div>

                            {question?.status?.value?.toLowerCase() ===
                                'pending' && (
                                <div className="flex items-center gap-2">
                                    <CheckAbility
                                        auth={auth}
                                        permission={Permission.QUESTION_EDIT}
                                    >
                                        <Link
                                            onClick={handleReject}
                                            className="btn btn-danger"
                                        >
                                            <FontAwesomeIcon
                                                icon="fas fa-xmark"
                                                className="mr-2 text-lg text-white"
                                            />
                                            Reject
                                        </Link>
                                    </CheckAbility>
                                    <CheckAbility
                                        auth={auth}
                                        permission={Permission.QUESTION_EDIT}
                                    >
                                        <Link
                                            onClick={handleApprove}
                                            className="btn btn-success"
                                        >
                                            <FontAwesomeIcon
                                                icon="fas fa-check"
                                                className="mr-2 text-lg text-white"
                                            />
                                            Approve
                                        </Link>
                                    </CheckAbility>
                                </div>
                            )}
                        </div>

                        <div className="mb-5">
                            <div>
                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Question Code
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {question.code}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Question Type
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {question.type?.label}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Tags
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {question.tags}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Status
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <Switch
                                                auth={auth}
                                                permission={
                                                    Permission.QUESTION_EDIT
                                                }
                                                id={question?.is_active?.id}
                                                isActive={
                                                    question?.is_active
                                                        ?.isActive
                                                }
                                                url={route(
                                                    'admin.questions.change-status',
                                                    question?.is_active?.id,
                                                )}
                                                title={`Are you sure you want to {{ACTION}} this question?`}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Verification Status
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p
                                                className={`rounded-full px-2 py-1 font-medium ${VerificationStatusclasses[question?.status?.value.toLowerCase()] || 'bg-gray-100 text-gray-600'}`}
                                            >
                                                {question?.status?.label}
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
                                                {processDate(
                                                    question?.created_at,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Question Navigation */}
            <div className="pt-5">
                <div className="panel mb-5">
                    <div className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                            <h6 className="text-lg font-semibold text-dark dark:text-white-light">
                                Question Preview
                            </h6>
                            <span className="text-sm text-gray-500">
                                {question.code ? `Code: ${question.code}` : `ID: ${question.id}`}
                            </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                            {navigation?.previous && (
                                <Link
                                    href={route('admin.questions.show', navigation.previous.uuid)}
                                    className="btn btn-outline-primary"
                                    title={`Previous: ${navigation.previous.code}`}
                                >
                                    <FontAwesomeIcon icon="fas fa-chevron-left" className="mr-2" />
                                    Previous Question
                                </Link>
                            )}
                            
                            <Link
                                href={route('admin.questions.index')}
                                className="btn btn-secondary"
                            >
                                <FontAwesomeIcon icon="fas fa-list" className="mr-2" />
                                Back to List
                            </Link>
                            
                            {navigation?.next && (
                                <Link
                                    href={route('admin.questions.show', navigation.next.uuid)}
                                    className="btn btn-outline-primary"
                                    title={`Next: ${navigation.next.code}`}
                                >
                                    Next Question
                                    <FontAwesomeIcon icon="fas fa-chevron-right" className="ml-2" />
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-0">
                <QuestionPreview
                    question={question.question}
                    questionType={question?.type?.value}
                    options={question.options}
                    answer={question.answer}
                />
            </div>

            {question.solution && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Solution
                            </h5>
                        </div>
                        <MathRenderer
                            content={question.solution}
                            className="prose mb-4"
                        />
                    </div>
                </div>
            )}

            {question.rejection_reason && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Rejection Reason
                            </h5>
                        </div>
                        <p className="mb-4">{question.rejection_reason}</p>
                    </div>
                </div>
            )}

            {/* Keyboard Shortcuts Help */}
            <div className="pt-5">
                <div className="panel bg-blue-50 dark:bg-blue-900/20">
                    <div className="p-4">
                        <h6 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-2">
                            ⌨️ Keyboard Shortcuts
                        </h6>
                        <div className="text-xs text-blue-600 dark:text-blue-300 space-y-1">
                            <div><kbd className="px-2 py-1 bg-white dark:bg-gray-700 rounded text-xs">←</kbd> Previous Question</div>
                            <div><kbd className="px-2 py-1 bg-white dark:bg-gray-700 rounded text-xs">→</kbd> Next Question</div>
                            <div><kbd className="px-2 py-1 bg-white dark:bg-gray-700 rounded text-xs">Esc</kbd> Back to List</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Rejection Reason Modal */}
            <Modal show={showRejectionModal} onClose={closeModal}>
                <div>
                    <form onSubmit={handleSubmit} className="p-6">
                        <div className="mt-6">
                            <InputLabel
                                htmlFor="rejection_reason"
                                value="Rejection Reason"
                                className="text-xl"
                                required
                            />

                            <textarea
                                id="rejection_reason"
                                name="rejection_reason"
                                onChange={(e) =>
                                    setData('rejection_reason', e.target.value)
                                }
                                rows={5}
                                className="form-input read-only:pointer-events-none read-only:cursor-not-allowed read-only:bg-[#eee] disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[#eee] dark:read-only:bg-[#1b2e4b] dark:disabled:bg-[#1b2e4b]"
                                placeholder="Enter a reason"
                            />

                            <InputError
                                message={errors.rejection_reason}
                                className="mt-2"
                            />
                        </div>

                        <div className="mt-6 flex justify-center gap-3">
                            <SecondaryButton onClick={closeModal}>
                                Cancel
                            </SecondaryButton>

                            <PrimaryButton disabled={processing}>
                                Submit
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
