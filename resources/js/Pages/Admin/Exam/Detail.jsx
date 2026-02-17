import Breadcrumb from '@/Components/Admin/Breadcrumb';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import Modal from '@/Components/Admin/Modals/Modal';
import CheckAbility from '@/Components/Admin/Permissions/CheckAbility';
import { Permission } from '@/constants/Permission';
import { sweetAlert } from '@/helpers/sweet-alert';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { calcDuration, processDate } from '@/utils/admin/dateUtils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import AddExamHistoriesTable from './Partials/AddExamHistoriesTable';
import ShowExamTakers from './Partials/ShowExamTakers';

export default function Details({
    auth,
    examTakers,
    exam: { data: exam },
    isLock,
    examUnlocked,
    totalPositiveMarks,
    changeHistoryMode,
    success,
    error,
    uuid,
}) {
    const { theme } = useSelector((state) => state.themeConfig);
    const [showRejectionModal, setShowRejectionModal] = useState(false);

    const { data, setData, post, errors, processing, clearErrors, reset } =
        useForm({
            id: exam?.id ?? '',
            verification_status: exam?.verification_status?.value ?? '',
            rejection_reason: exam?.rejection_reason ?? null,
        });

    const VerificationStatusclasses = {
        pending: 'bg-amber-100 text-amber-600',
        approved: 'bg-green-100 text-green-600',
        rejected: 'bg-red-100 text-red-600',
    };

    const examStatus = {
        active: 'bg-gray-100 text-gray-600',
        scheduled: 'bg-gray-100 text-gray-600',
        completed: 'bg-gray-100 text-gray-600',
    };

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
                            'admin.exams.change-verification-status',
                            data?.id,
                        ),
                        {
                            verification_status: 'approved',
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
        setData('verification_status', 'rejected');
        setShowRejectionModal(true);
    };

    const handleUnlock = (e) => {
        e.preventDefault();

        sweetAlert(
            false,
            {
                title: 'Are you sure you want unlock this exam? This action will allow modification',
                confirmButtonText: 'Yes, Unlock',
                cancelButtonText: 'Cancel',
                preConfirm: async () => {
                    router.post(
                        route('admin.exams.unlock', data?.id),
                        {
                            verification_status: 'approved',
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

    const handleSubmit = (e) => {
        e.preventDefault();

        post(route('admin.exams.change-verification-status', data?.id), {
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
            <Head title="Exam Detail" />

            <Breadcrumb
                breadcrumbs={[
                    {
                        to: route('admin.exams.index'),
                        label: 'Exam',
                    },
                    { label: 'Detail' },
                ]}
            />

            <div className="pt-5">
                <div className="grid grid-cols-1 gap-5 text-center md:grid-cols-1">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Exam Information
                            </h5>

                            {exam?.verification_status?.value?.toLowerCase() ===
                                'pending' && (
                                <div className="flex items-center gap-2">
                                    <CheckAbility
                                        auth={auth}
                                        permission={Permission.EXAM_EDIT}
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
                                        permission={Permission.EXAM_EDIT}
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

                            {/* Lock/Unlock Exam */}
                            {exam?.verification_status?.value?.toLowerCase() ===
                                'approved' &&
                                isLock === true && (
                                    <div className="flex items-center gap-2">
                                        {examUnlocked === false && (
                                            <CheckAbility
                                                auth={auth}
                                                permission={
                                                    Permission.EXAM_LOCK
                                                }
                                            >
                                                <Link
                                                    onClick={handleUnlock}
                                                    className="btn btn-secondary"
                                                >
                                                    <FontAwesomeIcon
                                                        icon="fas fa-lock"
                                                        className="mr-2 text-lg text-white"
                                                    />
                                                    Locked
                                                </Link>
                                            </CheckAbility>
                                        )}

                                        {examUnlocked === true && (
                                            <CheckAbility
                                                auth={auth}
                                                permission={
                                                    Permission.EXAM_LOCK
                                                }
                                            >
                                                <Link
                                                    className="btn btn-secondary"
                                                    disabled
                                                >
                                                    <FontAwesomeIcon
                                                        icon="fas fa-lock-open"
                                                        className="mr-2 text-lg text-white"
                                                    />
                                                    Un-locked
                                                </Link>
                                            </CheckAbility>
                                        )}

                                        <Link
                                            className="btn btn-primary"
                                            href={route(
                                                'admin.exams.edit',
                                                exam?.id,
                                            )}
                                        >
                                            Edit
                                        </Link>
                                    </div>
                                )}
                        </div>

                        <div className="mb-5">
                            <div>
                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Exam Code
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {exam?.code}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Exam Name
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {exam?.name}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Exam Type
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {exam.type?.label}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Duration
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {calcDuration(exam?.duration)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Question Paper
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                <a
                                                    href={route(
                                                        'admin.exams.question-paper',
                                                        { id: exam?.id },
                                                    )}
                                                    className="text-primary hover:underline"
                                                >
                                                    {exam?.name}{' '}
                                                    {exam?.type?.label}
                                                </a>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Exam Status
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p
                                                className={`rounded-full px-2 py-1 font-medium ${examStatus[exam?.exam_status?.value.toLowerCase()] || 'bg-gray-100 text-gray-600'}`}
                                            >
                                                {exam?.exam_status?.label}
                                            </p>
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
                                                className={`rounded-full px-2 py-1 font-medium ${VerificationStatusclasses[exam?.verification_status?.value.toLowerCase()] || 'bg-gray-100 text-gray-600'}`}
                                            >
                                                {
                                                    exam?.verification_status
                                                        ?.label
                                                }
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Marking by Exam
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {exam.is_marking_by_exam
                                                    ? 'Yes'
                                                    : 'No'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Partial Marks
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {exam.is_partial_marks
                                                    ? 'Yes'
                                                    : 'No'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {exam.is_marking_by_exam == '1' && (
                                    <>
                                        <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                            <div className="flex items-center justify-between py-2">
                                                <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                    Correct Answer Marks
                                                </h6>
                                                <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                    <p className="font-semibold">
                                                        {exam.positive_marks}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                            <div className="flex items-center justify-between py-2">
                                                <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                    Incorrect Answer Marks
                                                </h6>
                                                <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                    <p className="font-semibold">
                                                        {exam.negative_marks}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                            <div className="flex items-center justify-between py-2">
                                                <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                                    Not Attempted Marks
                                                </h6>
                                                <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                                    <p className="font-semibold">
                                                        {
                                                            exam.not_attempted_marks
                                                        }
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Passing Marks
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {exam?.passing_marks}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Total Marks
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {totalPositiveMarks}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            Start Date & Time
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {processDate(exam?.start_date)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-b border-[#ebedf2] dark:border-[#1b2e4b]">
                                    <div className="flex items-center justify-between py-2">
                                        <h6 className="font-semibold text-[#515365] dark:text-white-dark">
                                            End Date & Time
                                        </h6>
                                        <div className="flex items-start justify-between ltr:ml-auto rtl:mr-auto">
                                            <p className="font-semibold">
                                                {processDate(exam?.end_date)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Students */}

            {examTakers && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Exam Takers
                            </h5>
                        </div>
                        {/* <p className="mb-4">  */}
                        <ShowExamTakers
                            id={data.id}
                            examTakers={examTakers}
                            // onStudentSelect={onStudentSelect}
                            // onSelectAllStudents={onSelectAllStudents}
                        />
                        {/* </p> */}
                    </div>
                </div>
            )}

            {exam.overview && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Overview
                            </h5>
                        </div>
                        <div
                            className="prose mb-4"
                            dangerouslySetInnerHTML={{ __html: exam.overview }}
                        />
                    </div>
                </div>
            )}

            {exam.instructions && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Instruction
                            </h5>
                        </div>
                        <div
                            className="prose mb-4"
                            dangerouslySetInnerHTML={{
                                __html: exam.instructions,
                            }}
                        />
                    </div>
                </div>
            )}

            {/* {exam.question_format && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Question Format
                            </h5>
                        </div>
                        <div
                            className="mb-4"
                            dangerouslySetInnerHTML={{
                                __html: exam.question_format,
                            }}
                        />
                    </div>
                </div>
            )} */}

            {exam.rejection_reason && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Rejection Reason
                            </h5>
                        </div>
                        <p className="mb-4">{exam.rejection_reason}</p>
                    </div>
                </div>
            )}

            {/* Change History */}
            {exam?.id && changeHistoryMode && (
                <div className="pt-5">
                    <div className="panel">
                        <div className="mb-5 flex items-center justify-between border-b pb-2">
                            <h5 className="text-lg font-semibold dark:text-white-light">
                                Change History
                            </h5>
                        </div>
                        <AddExamHistoriesTable exam={exam} />
                    </div>
                </div>
            )}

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
