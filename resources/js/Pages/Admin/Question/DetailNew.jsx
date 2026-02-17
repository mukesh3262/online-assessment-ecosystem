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

export default function QuestionDetailNew({
    auth,
    question: { data: question },
    navigation,
    success,
    error,
    uuid,
}) {
    const { theme } = useSelector((state) => state.themeConfig);
    const [showRejectionModal, setShowRejectionModal] = useState(false);
    const [activeTab, setActiveTab] = useState('preview');
    
    // Remove debug logs for production

    const { data, setData, post, errors, processing, clearErrors, reset } =
        useForm({
            id: question?.id ?? '',
            status: question?.status?.value ?? '',
            rejection_reason: question?.rejection_reason ?? null,
        });

    const StatusClasses = {
        pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        approved: 'bg-green-100 text-green-800 border-green-200',
        rejected: 'bg-red-100 text-red-800 border-red-200',
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (document.activeElement.tagName === 'INPUT' || 
                document.activeElement.tagName === 'TEXTAREA') {
                return;
            }
            
            if (e.key === 'ArrowLeft' && navigation?.previous) {
                router.visit(route('admin.questions.show', navigation.previous.uuid));
            } else if (e.key === 'ArrowRight' && navigation?.next) {
                router.visit(route('admin.questions.show', navigation.next.uuid));
            }
        };

        document.addEventListener('keydown', handleKeyPress);
        return () => document.removeEventListener('keydown', handleKeyPress);
    }, [navigation]);

    const handleApprove = () => {
        sweetAlert(
            false,
            {
                title: 'Approve Question?',
                text: 'This question will be available for use in exams.',
                confirmButtonText: 'Yes, Approve',
                cancelButtonText: 'Cancel',
                preConfirm: async () => {
                    router.post(
                        route('admin.questions.change-verification-status', data?.id),
                        { status: 'approved' },
                        { preserveScroll: true }
                    );
                },
            },
            theme,
        );
    };

    const handleReject = () => {
        setData('status', 'rejected');
        setShowRejectionModal(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('admin.questions.change-verification-status', data?.id), {
            preserveScroll: true,
            onSuccess: () => {
                setShowRejectionModal(false);
                reset();
            },
        });
    };

    const closeModal = () => {
        setShowRejectionModal(false);
        clearErrors();
        reset();
    };

    return (
        <AuthenticatedLayout auth={auth} success={success} error={error} uuid={uuid}>
            <Head title={`Question ${question.code || question.id}`} />

            <Breadcrumb
                breadcrumbs={[
                    { to: route('admin.questions.index'), label: 'Questions' },
                    { label: question.code || `Question ${question.id}` }
                ]}
            />

            {/* Header with Navigation */}
            <div className="pt-5">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold mb-2">
                                {question.code ? `Question ${question.code}` : `Question #${question.id}`}
                            </h1>
                            <div className="flex items-center gap-4 text-blue-100">
                                <span className="flex items-center gap-2">
                                    <FontAwesomeIcon icon="fas fa-tag" />
                                    {question.subject?.name || 'No Subject Assigned'}
                                </span>
                                <span className="flex items-center gap-2">
                                    <FontAwesomeIcon icon="fas fa-layer-group" />
                                    {question.type?.label || 'Unknown Type'}
                                </span>
                                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${StatusClasses[question?.status?.value?.toLowerCase()] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                                    {question?.status?.label || 'Unknown Status'}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {navigation?.previous && (
                                <Link
                                    href={route('admin.questions.show', navigation.previous.uuid)}
                                    className="btn bg-white/20 hover:bg-white/30 text-white border-white/30"
                                    title={navigation.previous.code}
                                >
                                    <FontAwesomeIcon icon="fas fa-chevron-left" className="mr-2" />
                                    Previous
                                </Link>
                            )}

                            <Link
                                href={route('admin.questions.index')}
                                className="btn bg-white/20 hover:bg-white/30 text-white border-white/30"
                            >
                                <FontAwesomeIcon icon="fas fa-grid" className="mr-2" />
                                All Questions
                            </Link>

                            {navigation?.next && (
                                <Link
                                    href={route('admin.questions.show', navigation.next.uuid)}
                                    className="btn bg-white/20 hover:bg-white/30 text-white border-white/30"
                                    title={navigation.next.code}
                                >
                                    Next
                                    <FontAwesomeIcon icon="fas fa-chevron-right" className="ml-2" />
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="pt-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Left Column - Question Content */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* Question Content Card */}
                        <div className="panel">
                            <div className="p-6">
                                <h3 className="text-xl font-semibold text-dark dark:text-white mb-4 flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FontAwesomeIcon icon="fas fa-question-circle" className="text-blue-600" />
                                    </div>
                                    Question
                                </h3>
                                
                                <div className="prose prose-lg max-w-none dark:prose-invert">
                                    <MathRenderer content={question.question} />
                                </div>
                            </div>
                        </div>

                        {/* Options Card (for MCQ) */}
                        {question.type?.value === 'mcq' && question.options?.length > 0 && (
                            <div className="panel">
                                <div className="p-6">
                                    <h3 className="text-xl font-semibold text-dark dark:text-white mb-4 flex items-center gap-3">
                                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                            <FontAwesomeIcon icon="fas fa-list-ol" className="text-green-600" />
                                        </div>
                                        Answer Options
                                    </h3>
                                    
                                    <div className="grid gap-3">
                                        {question.options.map((option, index) => (
                                            <div 
                                                key={option.id}
                                                className={`p-4 rounded-lg border-2 transition-all ${
                                                    option.is_correct 
                                                        ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700' 
                                                        : 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700'
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                                        option.is_correct 
                                                            ? 'bg-green-500 text-white' 
                                                            : 'bg-gray-300 text-gray-700 dark:bg-gray-600 dark:text-gray-300'
                                                    }`}>
                                                        {String.fromCharCode(65 + index)}
                                                    </div>
                                                    <div className="flex-1">
                                                        <MathRenderer content={option.option || option.value} />
                                                        {option.is_correct && (
                                                            <div className="mt-2 text-sm text-green-600 font-medium flex items-center gap-1">
                                                                <FontAwesomeIcon icon="fas fa-check-circle" />
                                                                Correct Answer
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Answer Card (for Fill-in-blanks) */}
                        {question.type?.value === 'blanks' && (
                            <div className="panel">
                                <div className="p-6">
                                    <h3 className="text-xl font-semibold text-dark dark:text-white mb-4 flex items-center gap-3">
                                        <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                                            <FontAwesomeIcon icon="fas fa-pencil-alt" className="text-purple-600" />
                                        </div>
                                        Correct Answer
                                    </h3>
                                    
                                    <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4 dark:bg-purple-900/20 dark:border-purple-700">
                                        {question.answer ? (
                                            <>
                                                <div className="flex items-center gap-3 mb-3">
                                                    <FontAwesomeIcon icon="fas fa-bullseye" className="text-purple-600" />
                                                    <span className="font-semibold text-purple-800 dark:text-purple-300">Answer:</span>
                                                </div>
                                                <div className="text-lg font-mono bg-white dark:bg-gray-800 p-3 rounded border">
                                                    <MathRenderer content={question.answer.answer || question.answer.correct_answer} />
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-center py-8">
                                                <FontAwesomeIcon icon="fas fa-exclamation-circle" className="text-4xl text-gray-400 mb-4" />
                                                <p className="text-gray-600 dark:text-gray-400">No answer configured for this question</p>
                                                <p className="text-sm text-gray-500 mt-2">This may be a newly imported question that needs answer setup.</p>
                                            </div>
                                        )}
                                        
                                        {question.answer?.alternative_answer && (
                                            <div className="mt-4">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <FontAwesomeIcon icon="fas fa-plus-circle" className="text-purple-600" />
                                                    <span className="font-semibold text-purple-800 dark:text-purple-300">Alternative Answer:</span>
                                                </div>
                                                <div className="text-lg font-mono bg-white dark:bg-gray-800 p-3 rounded border">
                                                    <MathRenderer content={question.answer.alternative_answer || ''} />
                                                </div>
                                            </div>
                                        )}
                                        
                                        {question.answer && (
                                            <div className="mt-4 flex items-center gap-2 text-sm">
                                                <FontAwesomeIcon icon="fas fa-font" className="text-purple-600" />
                                                <span className="text-purple-800 dark:text-purple-300">
                                                    Case Sensitive: {(question.answer.is_case_sensitive || question.answer.case_sensitive) ? 'Yes' : 'No'}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Solution Card */}
                        {question.solution && (
                            <div className="panel">
                                <div className="p-6">
                                    <h3 className="text-xl font-semibold text-dark dark:text-white mb-4 flex items-center gap-3">
                                        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                                            <FontAwesomeIcon icon="fas fa-lightbulb" className="text-amber-600" />
                                        </div>
                                        Solution & Explanation
                                    </h3>
                                    
                                    <div className="prose prose-lg max-w-none dark:prose-invert bg-amber-50 dark:bg-amber-900/20 p-4 rounded-lg border border-amber-200 dark:border-amber-700">
                                        <MathRenderer content={question.solution} />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Metadata & Actions */}
                    <div className="space-y-6">
                        
                        {/* Quick Actions */}
                        <div className="panel">
                            <div className="p-6">
                                <h4 className="text-lg font-semibold text-dark dark:text-white mb-4">Quick Actions</h4>
                                
                                <div className="space-y-3">
                                    <CheckAbility auth={auth} permission={Permission.QUESTION_EDIT}>
                                        <Link
                                            href={route('admin.questions.edit', question.id)}
                                            className="btn btn-primary w-full"
                                        >
                                            <FontAwesomeIcon icon="fas fa-edit" className="mr-2" />
                                            Edit Question
                                        </Link>
                                    </CheckAbility>

                                    {question?.status?.value?.toLowerCase() === 'pending' && (
                                        <CheckAbility auth={auth} permission={Permission.QUESTION_EDIT}>
                                            <div className="grid grid-cols-2 gap-2">
                                                <button
                                                    onClick={handleApprove}
                                                    className="btn btn-success"
                                                >
                                                    <FontAwesomeIcon icon="fas fa-check" className="mr-1" />
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={handleReject}
                                                    className="btn btn-danger"
                                                >
                                                    <FontAwesomeIcon icon="fas fa-times" className="mr-1" />
                                                    Reject
                                                </button>
                                            </div>
                                        </CheckAbility>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Question Metadata */}
                        <div className="panel">
                            <div className="p-6">
                                <h4 className="text-lg font-semibold text-dark dark:text-white mb-4">Details</h4>
                                
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Code</span>
                                        <span className="font-mono text-sm bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                            {question.code || 'Auto-generated'}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Type</span>
                                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm font-medium">
                                            {question.type?.label}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Subject</span>
                                        <span className="text-sm font-medium">
                                            {question.subject?.name || 'No Subject Assigned'}
                                        </span>
                                    </div>
                                    
                                    {question.chapter && (
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Chapter</span>
                                            <span className="text-sm font-medium">
                                                {question.chapter.name}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {question.sub_topic && (
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Sub-topic</span>
                                            <span className="text-sm font-medium">
                                                {question.sub_topic}
                                            </span>
                                        </div>
                                    )}
                                    
                                    {question.complexity && (
                                        <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Complexity</span>
                                            <span className={`text-sm font-medium px-2 py-1 rounded ${(() => {
                                                const complexity = question.complexity ? String(question.complexity).toLowerCase() : '';
                                                return complexity === 'easy' ? 'bg-green-100 text-green-800' :
                                                       complexity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                                       complexity === 'hard' ? 'bg-red-100 text-red-800' :
                                                       'bg-gray-100 text-gray-800';
                                            })()}`}>
                                                {question.complexity}
                                            </span>
                                        </div>
                                    )}
                                    
                                    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Tags</span>
                                        <div className="flex flex-wrap gap-1 max-w-40">
                                            {question.tags ? question.tags.split(',').map((tag, index) => (
                                                <span key={index} className="bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 text-xs px-2 py-1 rounded">
                                                    {tag.trim()}
                                                </span>
                                            )) : (
                                                <span className="text-xs text-gray-500">No tags assigned</span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</span>
                                        <CheckAbility auth={auth} permission={Permission.QUESTION_EDIT}>
                                            <Switch
                                                id={question?.is_active?.id}
                                                isActive={question?.is_active?.isActive}
                                                url={route('admin.questions.change-status', question?.is_active?.id)}
                                                title="Toggle question active status"
                                            />
                                        </CheckAbility>
                                    </div>
                                    
                                    <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Created</span>
                                        <span className="text-sm text-gray-500">
                                            {question.created_at ? new Date(question.created_at).toLocaleDateString('en-GB', {
                                                day: '2-digit',
                                                month: 'short', 
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            }) : '-'}
                                        </span>
                                    </div>
                                    
                                    <div className="flex items-center justify-between py-2">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Last Updated</span>
                                        <span className="text-sm text-gray-500">
                                            {question.updated_at ? new Date(question.updated_at).toLocaleDateString('en-GB', {
                                                day: '2-digit',
                                                month: 'short', 
                                                year: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                            }) : '-'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Verification Status (if rejected) */}
                        {question.rejection_reason && (
                            <div className="panel bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700">
                                <div className="p-6">
                                    <h4 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-4 flex items-center gap-2">
                                        <FontAwesomeIcon icon="fas fa-exclamation-triangle" />
                                        Rejection Reason
                                    </h4>
                                    
                                    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-red-200 dark:border-red-700">
                                        <p className="text-red-800 dark:text-red-200">
                                            {question.rejection_reason}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Question Statistics */}
                        <div className="panel bg-gray-50 dark:bg-gray-900/20">
                            <div className="p-6">
                                <h4 className="text-lg font-semibold text-dark dark:text-white mb-4 flex items-center gap-2">
                                    <FontAwesomeIcon icon="fas fa-chart-bar" />
                                    Question Info
                                </h4>
                                
                                <div className="grid grid-cols-2 gap-4 text-center">
                                    <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
                                        <div className="text-lg font-bold text-blue-600">{question.options?.length || 0}</div>
                                        <div className="text-xs text-gray-500">Options</div>
                                    </div>
                                    
                                    <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
                                        <div className="text-lg font-bold text-green-600">
                                            {question.is_active?.isActive ? 'Active' : 'Inactive'}
                                        </div>
                                        <div className="text-xs text-gray-500">Status</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Help */}
                        <div className="panel bg-blue-50 dark:bg-blue-900/20">
                            <div className="p-4">
                                <h5 className="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
                                    <FontAwesomeIcon icon="fas fa-keyboard" />
                                    Navigation
                                </h5>
                                <div className="space-y-2 text-xs text-blue-600 dark:text-blue-300">
                                    <div className="flex items-center gap-2">
                                        <kbd className="px-2 py-1 bg-white dark:bg-gray-700 rounded text-xs border">←</kbd>
                                        <span>Previous Question</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <kbd className="px-2 py-1 bg-white dark:bg-gray-700 rounded text-xs border">→</kbd>
                                        <span>Next Question</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <kbd className="px-2 py-1 bg-white dark:bg-gray-700 rounded text-xs border">Esc</kbd>
                                        <span>Back to List</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Rejection Modal */}
            <Modal show={showRejectionModal} onClose={closeModal}>
                <div className="p-6">
                    <form onSubmit={handleSubmit}>
                        <h3 className="text-xl font-semibold text-dark dark:text-white mb-4">
                            Reject Question
                        </h3>
                        
                        <div className="mb-6">
                            <InputLabel
                                htmlFor="rejection_reason"
                                value="Rejection Reason"
                                required
                            />
                            <textarea
                                id="rejection_reason"
                                value={data.rejection_reason || ''}
                                onChange={(e) => setData('rejection_reason', e.target.value)}
                                className="mt-2 w-full rounded-lg border-gray-300 dark:border-gray-700 dark:bg-gray-800"
                                rows={4}
                                placeholder="Please provide a clear reason for rejecting this question..."
                                required
                            />
                            <InputError message={errors.rejection_reason} className="mt-2" />
                        </div>
                        
                        <div className="flex items-center gap-3 justify-end">
                            <SecondaryButton type="button" onClick={closeModal}>
                                Cancel
                            </SecondaryButton>
                            <PrimaryButton disabled={processing}>
                                {processing ? 'Rejecting...' : 'Reject Question'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}