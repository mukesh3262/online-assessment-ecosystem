import InputError from '@/Components/Admin/Form/InputError';
import AddQuestionsTable from '../AddQuestionsTable';

export default function Step2({
    data,
    fieldRefs,
    errors,
    onQuestionSelect,
    setPreviewQuestion,
    setIsPreview,
    onSelectAllQuestions,
}) {
    return (
        <>
            {/* Questions */}
            <div ref={(el) => (fieldRefs.current['exam_questions'] = el)}>
                <AddQuestionsTable
                    selectedQuestions={data.exam_questions}
                    onQuestionSelect={onQuestionSelect}
                    setPreviewQuestion={setPreviewQuestion}
                    setIsPreview={setIsPreview}
                    onSelectAllQuestions={onSelectAllQuestions}
                />
                <InputError message={errors.exam_questions} className="mt-2" />
            </div>
        </>
    );
}
