import Breadcrumb from '@/Components/Admin/Breadcrumb';
import LinkButton from '@/Components/Admin/Buttons/LinkButton';
import PrimaryButton from '@/Components/Admin/Buttons/PrimaryButton';
import SecondaryButton from '@/Components/Admin/Buttons/SecondaryButton';
import Modal from '@/Components/Admin/Modals/Modal';
import SimpleTour, { TourButton } from '@/Components/Admin/GuidedTour/SimpleTour';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { errorAlert } from '@/helpers/sweet-alert';
import { Head, useForm } from '@inertiajs/react';
import { format } from 'date-fns';
import { useEffect, useRef, useState } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import QuestionPreview from '../Question/Partials/QuestionPreview';
import Step1 from './Partials/AddEditExam/Step1';
import Step2 from './Partials/AddEditExam/Step2';
import Step3 from './Partials/AddEditExam/Step3';
import Step4 from './Partials/AddEditExam/Step4';

export default function ExamAddEdit({
    auth,
    exam: { data: exam } = {},
    examTypes,
    selectedExamType = examTypes?.[0],
    success,
    error,
    uuid,
}) {
    const [currentStep, setCurrentStep] = useState(1);
    const fieldRefs = useRef({}); // Store refs
    const [isPreview, setIsPreview] = useState(false);
    const [previewQuestion, setPreviewQuestion] = useState(null);
    const [startTourFunction, setStartTourFunction] = useState(null);

    // Tour steps for Exam Creation
    const examTourSteps = [
        {
            selector: '[data-tour="exam-welcome"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Welcome to Exam Creation!</h3>
                    <p>Let's create a comprehensive exam step by step. This 4-step wizard will guide you through setting up exams for students.</p>
                    <p className="mt-2 text-sm text-gray-600">You can create both practice and actual exams here!</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="step1-basic"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Step 1: Basic Information</h3>
                    <p>Set up your exam's basic details:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li><strong>Exam Name:</strong> Clear, descriptive name for students</li>
                        <li><strong>Exam Type:</strong> Practice or Assessment mode</li>
                        <li><strong>Schedule:</strong> When the exam runs</li>
                        <li><strong>Description:</strong> What students will see</li>
                    </ul>
                </div>
            ),
        },
        {
            selector: '[data-tour="step2-students"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Step 2: Add Students</h3>
                    <p>Choose which students can take this exam:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>Search and select individual students</li>
                        <li>Use bulk selection for entire classes</li>
                        <li>Students will see this exam in their dashboard</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600">You can modify student access later if needed.</p>
                </div>
            ),
        },
        {
            selector: '[data-tour="step3-questions"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Step 3: Select Questions</h3>
                    <p>Build your question paper:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li>Browse from question bank by subject/chapter</li>
                        <li>Preview questions before adding</li>
                        <li>Set custom marks for each question</li>
                        <li>Reorder questions as needed</li>
                    </ul>
                </div>
            ),
        },
        {
            selector: '[data-tour="step4-settings"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Step 4: Exam Settings</h3>
                    <p>Configure exam behavior:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li><strong>Time Limits:</strong> Overall duration</li>
                        <li><strong>Question Settings:</strong> Navigation, review mode</li>
                        <li><strong>Marking:</strong> Negative marking, partial marks</li>
                        <li><strong>Security:</strong> Anti-cheating measures</li>
                    </ul>
                </div>
            ),
        },
        {
            selector: '[data-tour="exam-navigation"]',
            content: (
                <div>
                    <h3 className="text-lg font-semibold mb-2">Navigation & Preview</h3>
                    <p>Use the step navigation to move between sections:</p>
                    <ul className="list-disc list-inside mt-2 space-y-1">
                        <li><strong>Previous/Next:</strong> Navigate between steps</li>
                        <li><strong>Preview:</strong> See how students will experience the exam</li>
                        <li><strong>Save:</strong> Save as draft or publish</li>
                    </ul>
                    <p className="mt-2 text-sm text-gray-600">You can always edit exams before they start!</p>
                </div>
            ),
        },
    ];

    const [isMarkingByExam, setIsMarkingByExam] = useState(
        exam?.is_marking_by_exam || false,
    );
    const [isPartialMarks, setIsPartialMarks] = useState(
        exam?.is_partial_marks || false,
    );

    // state for exam type
    const [selectedType, setSelectedType] = useState(selectedExamType ?? null);
    // state for form
    const { data, setData, post, errors, processing } = useForm({
        id: exam?.id ?? '',
        name: exam?.name ?? '',
        start_date: exam?.start_date ?? '',
        end_date: exam?.end_date ?? '',
        duration: '', // Duration in HH:MM format
        exam_type: exam?.type?.value ?? selectedType?.value,
        exam_questions: exam?.questions.map((item) => item.uuid) ?? [],
        exam_students: exam?.attendees.map((item) => item.uuid) ?? [],
        overview: exam?.overview ?? '',
        instructions: exam?.instructions ?? '',
        question_format: exam?.question_format ?? '',
        attachment: null,
        is_marking_by_exam: isMarkingByExam,
        is_partial_marks: isPartialMarks,
        positive_marks: exam?.positive_marks ?? 0,
        negative_marks: exam?.negative_marks ?? 0,
        not_attempted_marks: exam?.not_attempted_marks ?? 0,
        passing_marks: exam?.passing_marks ?? 0,
        exam_questions_marks:
            exam?.exam_questions_marks ??
            exam?.questions.map((item) => ({
                id: item.uuid,
                question: item.question,
                positive_marks: item.positive_marks ?? 0,
                negative_marks: item.negative_marks ?? 0,
                not_attempted_marks: item.not_attempted_marks ?? 0,
            })),
    });

    const [passingMarks, setPassingMarks] = useState(
        data.exam_questions_marks ?? [],
    );
    const [passingMarksError, setPassingMarksError] = useState([]);
    const [totalPositiveMarks, setTotalPositiveMarks] = useState(0);


    // Old datetime picker handlers removed - using duration-based calculation in Step1 component

    const onQuestionSelect = (
        questionID,
        isChecked,
        positive_marks,
        question,
    ) => {
        // console.log('onQuestionSelect', questionID, isChecked, positive_marks, question)
        setData('exam_questions', [
            ...(isChecked
                ? [...data.exam_questions, questionID]
                : data.exam_questions.filter((id) => id !== questionID)),
        ]);

        setPassingMarks([
            ...(isChecked
                ? [...passingMarks, { id: questionID, positive_marks }]
                : passingMarks.filter((q) => q.id !== questionID)),
        ]);

        setData('exam_questions_marks', [
            ...(isChecked
                ? [
                      ...(data.exam_questions_marks ?? []),
                      {
                          id: questionID,
                          question,
                          positive_marks: 0,
                          negative_marks: 0,
                          not_attempted_marks: 0,
                      },
                  ]
                : (data.exam_questions_marks || []).filter(
                      (item) => item.id !== questionID,
                  )),
        ]);
    };

    const onStudentSelect = (student, isChecked) => {
        setData('exam_students', [
            ...(isChecked
                ? [...data.exam_students, student]
                : data.exam_students.filter((id) => id !== student)),
        ]);
    };

    const onSelectAllQuestions = (questionIds, questionDetails, isChecked) => {
        // Update exam_questions
        setData((prevData) => ({
            ...prevData,
            exam_questions: isChecked
                ? [
                      ...prevData.exam_questions,
                      ...questionIds.filter(
                          (id) => !prevData.exam_questions.includes(id),
                      ),
                  ]
                : prevData.exam_questions.filter(
                      (id) => !questionIds.includes(id),
                  ),
        }));

        // Update passingMarks
        setPassingMarks((prevPassingMarks) => {
            if (isChecked) {
                const newPassingMarks = questionDetails.filter(
                    (question) =>
                        !prevPassingMarks.some((q) => q.id === question.id),
                );

                return [...prevPassingMarks, ...newPassingMarks];
            } else {
                return prevPassingMarks.filter(
                    (q) => !questionIds.includes(q.id),
                );
            }
        });

        // Update exam_questions_marks
        setData((prevData) => ({
            ...prevData,
            exam_questions_marks: isChecked
                ? [
                      ...(prevData.exam_questions_marks ?? []),
                      ...questionIds
                          .filter(
                              (id) =>
                                  !prevData.exam_questions_marks?.some(
                                      (item) => item.id === id,
                                  ),
                          )
                          .map((id) => {
                              const questionDetail = questionDetails.find(
                                  (q) => q.id === id,
                              );
                              return {
                                  id,
                                  question: questionDetail?.question || null,
                                  positive_marks: 0,
                                  negative_marks: 0,
                                  not_attempted_marks: 0,
                              };
                          }),
                  ]
                : prevData.exam_questions_marks.filter(
                      (item) => !questionIds.includes(item.id),
                  ),
        }));
    };

    const onSelectAllStudents = (students, isChecked) => {
        setData((prevData) => ({
            ...prevData, // Keep existing form data
            exam_students: isChecked
                ? [
                      ...prevData.exam_students,
                      ...students.filter(
                          (id) => !prevData.exam_students.includes(id),
                      ),
                  ] // Add missing IDs
                : prevData.exam_students.filter((id) => !students.includes(id)), // Remove only given IDs
        }));
    };

    const scrollToError = () => {
        for (const key in errors) {
            const ref = fieldRefs.current[key];
            if (ref && typeof ref.scrollIntoView === 'function') {
                ref.scrollIntoView({ behavior: 'smooth', block: 'center' });
                ref.focus?.();
                break;
            }
        }
    };

    // handle form submit
    const handleSubmit = (e) => {
        e.preventDefault();
        if (exam?.id) {
            post(route('admin.exams.update', exam?.id), {
                forceFormData: true,
                preserveScroll: true,
            });
        } else {
            post(route('admin.exams.store'), {
                forceFormData: true,
                preserveScroll: true,
            });
        }
    };

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            console.log('errors', errors, passingMarksError);
            const hasExamQuestionsMarksError = Object.keys(errors).some((key) =>
                key.startsWith('exam_questions_marks.'),
            );

            if (
                errors.name ||
                errors.exam_type ||
                errors.start_date ||
                errors.end_date ||
                errors.attachment ||
                errors.overview ||
                errors.instructions
            ) {
                setCurrentStep(1);
            } else if (errors.exam_questions) {
                setCurrentStep(2);
            } else if (
                errors.positive_marks ||
                errors.negative_marks ||
                errors.not_attempted_marks ||
                errors.passing_marks ||
                hasExamQuestionsMarksError
            ) {
                setCurrentStep(3);
            } else if (errors.exam_students) {
                setCurrentStep(4);
            }
            scrollToError();
        }
    }, [errors]);

    useEffect(() => {
        let totalMarks = 0;
        if (isMarkingByExam) {
            const questionLength = data.exam_questions.length;
            totalMarks = questionLength * data.positive_marks;
        } else {
            totalMarks =
                data?.exam_questions_marks?.reduce(
                    (acc, curr) => acc + parseFloat(curr.positive_marks || 0),
                    0,
                ) || 0;
        }

        setTotalPositiveMarks(totalMarks);
        setData('total_positive_marks', totalMarks);
    }, [
        passingMarks,
        isMarkingByExam,
        data.positive_marks,
        JSON.stringify(data.exam_questions_marks),
        passingMarksError,
    ]);

    // Validate current step before allowing navigation
    const validateCurrentStep = () => {
        const stepErrors = [];
        console.log('Validating step:', currentStep, 'with data:', data);

        switch (currentStep) {
            case 1: // Basic Information Step
                if (!data.name || data.name.length < 3) {
                    stepErrors.push(
                        'Exam name is required and must be at least 3 characters long',
                    );
                }
                if (!data.exam_type) {
                    stepErrors.push('Exam type is required');
                }
                if (!data.start_date) {
                    stepErrors.push('Start date is required');
                } else {
                    // Check if start date is in the future (5 minute buffer)
                    const startDateTime = new Date(data.start_date);
                    const minTime = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now
                    if (startDateTime < minTime) {
                        stepErrors.push(
                            'Exam start date and time must be at least 5 minutes from now to allow for proper scheduling.',
                        );
                    }
                }
                if (!data.end_date) {
                    stepErrors.push('End date is required');
                } else if (data.start_date) {
                    // Check if end date is after start date
                    const startDateTime = new Date(data.start_date);
                    const endDateTime = new Date(data.end_date);
                    if (endDateTime <= startDateTime) {
                        stepErrors.push('End date must be after start date');
                    }
                }
                if (!exam?.id && !data.attachment) {
                    stepErrors.push('Exam image is required');
                }
                if (!data.overview || data.overview.trim().length < 3) {
                    stepErrors.push(
                        'Overview is required and must be at least 3 characters long',
                    );
                } else {
                    // Check if overview contains meaningful content (strip HTML tags)
                    const textContent = data.overview
                        .replace(/<[^>]*>/g, '')
                        .trim();
                    if (textContent.length < 3) {
                        stepErrors.push(
                            'Overview must contain meaningful text content',
                        );
                    }
                }
                if (!data.instructions || data.instructions.trim().length < 3) {
                    stepErrors.push(
                        'Instructions are required and must be at least 3 characters long',
                    );
                } else {
                    // Check if instructions contain meaningful content (strip HTML tags)
                    const textContent = data.instructions
                        .replace(/<[^>]*>/g, '')
                        .trim();
                    if (textContent.length < 3) {
                        stepErrors.push(
                            'Instructions must contain meaningful text content',
                        );
                    }
                }
                break;

            case 2: // Questions Step
                if (!data.exam_questions || data.exam_questions.length === 0) {
                    stepErrors.push('Please select at least one question');
                }
                break;

            case 3: // Marks Step
                if (isMarkingByExam) {
                    if (!data.positive_marks || data.positive_marks <= 0) {
                        stepErrors.push(
                            'Positive marks must be greater than 0',
                        );
                    }
                    if (!data.negative_marks || data.negative_marks >= 0) {
                        stepErrors.push('Negative marks must be less than 0');
                    }
                } else {
                    // Validate individual question marks
                    if (data.exam_questions_marks) {
                        data.exam_questions_marks.forEach((question, index) => {
                            if (
                                !question.positive_marks ||
                                question.positive_marks <= 0
                            ) {
                                stepErrors.push(
                                    `Question ${index + 1}: Positive marks must be greater than 0`,
                                );
                            }
                            if (
                                !question.negative_marks ||
                                question.negative_marks >= 0
                            ) {
                                stepErrors.push(
                                    `Question ${index + 1}: Negative marks must be less than 0`,
                                );
                            }
                        });
                    }
                }
                if (!data.passing_marks || data.passing_marks <= 0) {
                    stepErrors.push('Passing marks must be greater than 0');
                }
                break;

            case 4: // Students Step
                if (!data.exam_students || data.exam_students.length === 0) {
                    stepErrors.push('Please select at least one student');
                }
                break;
        }

        return stepErrors;
    };

    const handleNextStep = () => {
        const validationErrors = validateCurrentStep();

        if (validationErrors.length > 0) {
            const errorMessage =
                validationErrors.length === 1
                    ? validationErrors[0]
                    : `Please fix the following errors:\n\n• ${validationErrors.join('\n• ')}`;

            errorAlert(errorMessage);
            return; // Don't proceed to next step
        }

        setCurrentStep(currentStep + 1);
    };

    return (
        <AuthenticatedLayout
            auth={auth}
            success={success}
            error={error}
            uuid={uuid}
        >
            <Head title={`Exams ${exam?.id ? 'Edit' : 'Add'}`} />

            <div className="flex items-center justify-between">
                <Breadcrumb
                    breadcrumbs={[
                        {
                            to: route('admin.exams.index'),
                            label: 'Exams',
                        },
                        { label: exam?.id ? 'Edit' : 'Add' },
                    ]}
                />
                
                <div className="ml-auto">
                    {startTourFunction ? (
                        <TourButton onStartTour={startTourFunction} tourKey="exam-creation" />
                    ) : (
                        <button 
                            className="btn btn-outline-info btn-sm" 
                            disabled 
                            title="Tour is loading..."
                        >
                            <FontAwesomeIcon icon="fas fa-question-circle" className="mr-2" />
                            Help Tour (Loading...)
                        </button>
                    )}
                </div>
            </div>

            <SimpleTour 
                tourKey="exam-creation" 
                steps={examTourSteps}
                onTourControlReady={(tourFunction) => {
                    console.log('ExamAddEdit: Received function from SimpleTour');
                    setStartTourFunction(() => tourFunction);
                    console.log('ExamAddEdit: Function stored using functional update');
                }}
            >
                {/* Main Content */}
                <div className="pt-5" data-tour="exam-welcome">
                    <div className="panel space-y-8">
                        <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                            <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                                Exam {exam?.id ? 'Edit' : 'Add'}
                            </h5>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {currentStep === 1 && (
                                <div data-tour="step1-basic">
                                    <Step1
                                data={data}
                                setData={setData}
                                errors={errors}
                                fieldRefs={fieldRefs}
                                selectedType={selectedType}
                                setSelectedType={setSelectedType}
                                examTypes={examTypes}
                                exam={exam}
                            />
                            </div>
                        )}

                        {currentStep === 2 && (
                            <div data-tour="step2-students">
                                <Step2
                                data={data}
                                errors={errors}
                                fieldRefs={fieldRefs}
                                onQuestionSelect={onQuestionSelect}
                                setPreviewQuestion={setPreviewQuestion}
                                setIsPreview={setIsPreview}
                                onSelectAllQuestions={onSelectAllQuestions}
                            />
                            </div>
                        )}

                        {currentStep === 3 && (
                            <div data-tour="step3-questions">
                                <Step3
                                isMarkingByExam={isMarkingByExam}
                                setIsMarkingByExam={setIsMarkingByExam}
                                isPartialMarks={isPartialMarks}
                                setIsPartialMarks={setIsPartialMarks}
                                fieldRefs={fieldRefs}
                                data={data}
                                setData={setData}
                                errors={errors}
                                passingMarksError={passingMarksError}
                                totalPositiveMarks={totalPositiveMarks}
                                setPassingMarksError={setPassingMarksError}
                            />
                            </div>
                        )}

                        {currentStep === 4 && (
                            <div data-tour="step4-settings">
                                <Step4
                                data={data}
                                errors={errors}
                                fieldRefs={fieldRefs}
                                onStudentSelect={onStudentSelect}
                                onSelectAllStudents={onSelectAllStudents}
                            />
                            </div>
                        )}

                        <div className="!mt-6 flex items-center justify-between" data-tour="exam-navigation">
                            <div className="ml-auto flex gap-3">
                                <LinkButton href={route('admin.exams.index')}>
                                    Cancel
                                </LinkButton>

                                {currentStep > 1 && (
                                    <SecondaryButton
                                        type="button"
                                        onClick={() =>
                                            setCurrentStep(currentStep - 1)
                                        }
                                    >
                                        Previous
                                    </SecondaryButton>
                                )}

                                {currentStep < 4 ? (
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={handleNextStep}
                                    >
                                        Next
                                    </button>
                                ) : (
                                    <PrimaryButton
                                        type="submit"
                                        disabled={processing}
                                    >
                                        Save
                                    </PrimaryButton>
                                )}
                            </div>
                        </div>
                    </form>
                </div>
            </div>
            </SimpleTour>

            {/* Preview Modal */}
            <Modal
                show={isPreview}
                onClose={() => {
                    setIsPreview((prev) => !prev);
                }}
            >
                <div className="pt-5">
                    <div className="panel space-y-8">
                        <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                            <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                                Question Preview
                            </h5>
                        </div>
                        <QuestionPreview
                            question={previewQuestion?.question}
                            questionType={previewQuestion?.type?.value}
                            options={previewQuestion?.options}
                            answer={previewQuestion?.answer}
                            solution={previewQuestion?.solution}
                        />
                    </div>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}
