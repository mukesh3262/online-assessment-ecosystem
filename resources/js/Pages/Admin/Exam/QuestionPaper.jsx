import Breadcrumb from '@/Components/Admin/Breadcrumb';
import AuthenticatedLayout from '@/Layouts/Admin/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import SingleQuestion from '../Question/Partials/SingleQuestion';

export default function QuestionPaper({
    auth,
    exam: { data: exam },
    questions: { data: questions },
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
                <div className="panel space-y-8">
                    <div className="mb-4.5 flex flex-col justify-between gap-5 md:flex-row md:items-center">
                        <h5 className="text-lg font-semibold text-dark dark:text-white-light">
                            {exam?.name} {exam.type?.label}
                        </h5>
                    </div>

                    {questions.map((question, index) => {
                        const questionMark = exam.exam_questions_marks.find(
                            (item) => item.id === question.id,
                        );
                        const positiveMarks =
                            exam?.is_marking_by_exam === 1
                                ? exam.positive_marks
                                : questionMark.positive_marks;
                        const negativeMarks =
                            exam?.is_marking_by_exam === 1
                                ? exam.negative_marks
                                : questionMark.negative_marks;

                        return (
                            <SingleQuestion
                                key={question.id}
                                question={question.question}
                                questionType={question?.type?.value}
                                options={question.options}
                                answer={question.answer?.answer}
                                positive_marks={positiveMarks}
                                negative_marks={negativeMarks}
                                length={questions.length}
                                index={index + 1}
                            />
                        );
                    })}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
