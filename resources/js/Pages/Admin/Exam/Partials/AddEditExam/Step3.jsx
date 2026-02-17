import InputError from '@/Components/Admin/Form/InputError';
import InputLabel from '@/Components/Admin/Form/InputLabel';
import TextInput from '@/Components/Admin/Form/TextInput';
import MathRenderer from '@/Components/Frontend/MathRenderer';
import 'react-datepicker/dist/react-datepicker.css';

export default function Step3({
    isMarkingByExam,
    setIsMarkingByExam,
    isPartialMarks,
    setIsPartialMarks,
    fieldRefs,
    data,
    setData,
    errors,
    passingMarksError,
    totalPositiveMarks,
    setPassingMarksError,
}) {
    const updateQuestionMark = (questionId, field, value) => {
        const existing = data.exam_questions_marks.find(
            (item) => item.id === questionId,
        );

        let updatedMarks;

        if (existing) {
            updatedMarks = data.exam_questions_marks.map((item) =>
                item.id === questionId ? { ...item, [field]: value } : item,
            );
        } else {
            updatedMarks = [
                ...data.exam_questions_marks,
                {
                    id: questionId,
                    positive_marks: field === 'positive_marks' ? value : '',
                    negative_marks: field === 'negative_marks' ? value : '',
                    not_attempted_marks:
                        field === 'not_attempted_marks' ? value : '',
                },
            ];
        }

        setData('exam_questions_marks', updatedMarks);
    };

    return (
        <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="mb-3">
                    <div className="flex items-center gap-2">
                        <label className="flex cursor-pointer select-none items-center">
                            <div className="relative">
                                <input
                                    type="checkbox"
                                    checked={isMarkingByExam}
                                    onChange={(e) => {
                                        setIsMarkingByExam(e.target.checked);
                                        setData(
                                            'is_marking_by_exam',
                                            e.target.checked ? 1 : 0,
                                        );
                                    }}
                                    className="sr-only"
                                />
                                <div
                                    className={`box block h-8 w-14 rounded-full ${
                                        isMarkingByExam
                                            ? 'bg-primary'
                                            : 'bg-dark'
                                    }`}
                                ></div>
                                <div
                                    className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${
                                        isMarkingByExam
                                            ? 'translate-x-full'
                                            : ''
                                    }`}
                                ></div>
                            </div>
                        </label>
                        <span>Marking By Exam</span>
                    </div>

                    <p className="text-sm text-gray-500">
                        <strong>Note:</strong> If{' '}
                        <strong>Marking By Exam</strong> is enabled, the total
                        marks will be calculated based on the entire exam. If
                        disabled, the marks will be calculated individually for
                        each question.
                    </p>
                </div>
                <div className="mb-3">
                    <div className="flex items-center gap-2">
                        <label className="flex cursor-pointer select-none items-center">
                            <div className="relative">
                                <input
                                    type="checkbox"
                                    checked={isPartialMarks}
                                    onChange={(e) => {
                                        setIsPartialMarks(e.target.checked);
                                        setData(
                                            'is_partial_marks',
                                            e.target.checked ? 1 : 0,
                                        );
                                    }}
                                    className="sr-only"
                                />
                                <div
                                    className={`box block h-8 w-14 rounded-full ${
                                        isPartialMarks
                                            ? 'bg-primary'
                                            : 'bg-dark'
                                    }`}
                                ></div>
                                <div
                                    className={`absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white transition ${
                                        isPartialMarks ? 'translate-x-full' : ''
                                    }`}
                                ></div>
                            </div>
                        </label>
                        <span>Partial Marks</span>
                    </div>

                    <p className="mt-2 text-sm text-gray-500">
                        <strong>Note:</strong> If <strong>Partial Marks</strong>{' '}
                        is enabled, candidates selecting some correct options
                        (without selecting any incorrect ones) in multi-option
                        questions will receive proportional marks based on the
                        number of correct options selected. If any incorrect
                        option is selected, negative marking will be applied. If
                        disabled, candidates must select all correct options to
                        get full marks; any mistake results in full negative
                        marking.
                    </p>
                </div>
            </div>

            {isMarkingByExam && (
                <>
                    <hr className="my-5" />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Correct Answer Marks */}
                        <div
                            className="mb-3"
                            ref={(el) =>
                                (fieldRefs.current['positive_marks'] = el)
                            }
                        >
                            <InputLabel
                                htmlFor="positive_marks"
                                value="Correct Answer Marks"
                                required
                            />

                            <TextInput
                                id="positive_marks"
                                name="positive_marks"
                                type="text"
                                value={data.positive_marks}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (/^-?\d{0,2}(\.\d?)?$/.test(value)) {
                                        setData('positive_marks', value);
                                    }
                                }}
                                inputMode="decimal"
                                placeholder="e.g. -2, 9.9"
                                maxLength={5}
                            />

                            <InputError
                                message={errors.positive_marks}
                                className="mt-2"
                            />
                        </div>

                        {/* Incorrect Answer Marks  */}
                        <div
                            className="mb-3"
                            ref={(el) =>
                                (fieldRefs.current['negative_marks'] = el)
                            }
                        >
                            <InputLabel
                                htmlFor="negative_marks"
                                value="Incorrect Answer Marks"
                                required
                            />

                            <TextInput
                                id="negative_marks"
                                name="negative_marks"
                                type="text"
                                value={data.negative_marks}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (/^-?\d{0,2}(\.\d?)?$/.test(value)) {
                                        setData('negative_marks', value);
                                    }
                                }}
                                inputMode="decimal"
                                placeholder="e.g. -2, 9.9"
                                maxLength={5}
                            />

                            <InputError
                                message={errors.negative_marks}
                                className="mt-2"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div
                            className="mb-3"
                            ref={(el) =>
                                (fieldRefs.current['not_attempted_marks'] = el)
                            }
                        >
                            <InputLabel
                                htmlFor="not_attempted_marks"
                                value="Not Attempted Marks"
                                required
                            />

                            <TextInput
                                id="not_attempted_marks"
                                name="not_attempted_marks"
                                type="text"
                                value={data.not_attempted_marks}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (/^-?\d{0,2}(\.\d?)?$/.test(value)) {
                                        setData('not_attempted_marks', value);
                                    }
                                }}
                                inputMode="decimal"
                                placeholder="e.g. -2, 9.9"
                                maxLength={5}
                            />

                            <InputError
                                message={errors.not_attempted_marks}
                                className="mt-2"
                            />
                        </div>
                    </div>
                </>
            )}

            {!isMarkingByExam && data?.exam_questions_marks?.length > 0 && (
                <>
                    <hr className="my-5" />
                    {data.exam_questions_marks.map((question, index) => {
                        const markEntry = data.exam_questions_marks.find(
                            (item) => item.id === question.id,
                        );

                        return (
                            <div key={index} className="mb-5">
                                <h3 className="mb-2 font-semibold">
                                    <strong>Question {index + 1}: </strong>
                                    <MathRenderer
                                        content={question.question}
                                        className="text-base font-medium text-gray-500 sm:text-lg"
                                    />
                                </h3>
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="col-span-1">
                                        <InputLabel
                                            htmlFor={`positive_marks_${index}`}
                                            value="Correct Answer"
                                        />
                                        <TextInput
                                            id={`positive_marks_${index}`}
                                            type="number"
                                            className="mt-1 block w-full"
                                            value={
                                                markEntry?.positive_marks ?? 1
                                            }
                                            onChange={(e) =>
                                                updateQuestionMark(
                                                    question.id,
                                                    'positive_marks',
                                                    e.target.value,
                                                )
                                            }
                                            min={1}
                                            maxLength={5}
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `exam_questions_marks.${index}.positive_marks`
                                                ]
                                            }
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <InputLabel
                                            htmlFor={`negative_marks_${index}`}
                                            value="Negative Answer"
                                        />
                                        <TextInput
                                            id={`negative_marks_${index}`}
                                            type="text"
                                            className="mt-1 block w-full"
                                            value={
                                                markEntry?.negative_marks ?? 0
                                            }
                                            onChange={(e) =>
                                                updateQuestionMark(
                                                    question.id,
                                                    'negative_marks',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `exam_questions_marks.${index}.negative_marks`
                                                ]
                                            }
                                            className="mt-2"
                                        />
                                    </div>
                                    <div className="col-span-1">
                                        <InputLabel
                                            htmlFor={`not_attempted_marks_${index}`}
                                            value="Not Attempted Answer"
                                        />
                                        <TextInput
                                            id={`not_attempted_marks_${index}`}
                                            type="text"
                                            className="mt-1 block w-full"
                                            value={
                                                markEntry?.not_attempted_marks ??
                                                0
                                            }
                                            onChange={(e) =>
                                                updateQuestionMark(
                                                    question.id,
                                                    'not_attempted_marks',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={
                                                errors[
                                                    `exam_questions_marks.${index}.not_attempted_marks`
                                                ]
                                            }
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </>
            )}

            <hr className="my-5" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Passing marks */}
                <div
                    className="mb-3"
                    ref={(el) => (fieldRefs.current['passing_marks'] = el)}
                >
                    <InputLabel
                        htmlFor="passing_marks"
                        value="Passing Marks"
                        required
                    />
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        Total Positive Marks: <strong>{totalPositiveMarks}</strong>
                    </div>

                    <TextInput
                        id="passing_marks"
                        name="passing_marks"
                        type="text"
                        value={data.passing_marks}
                        onChange={(e) => {
                            const value = e.target.value;

                            // Allow up to 2 digits before the decimal and 1 digit after
                            const isValidFormat = /^-?\d{0,2}(\.\d?)?$/.test(
                                value,
                            );

                            if (isValidFormat) {
                                const numericValue = parseFloat(value);

                                // Allow empty string or valid value within allowed limit
                                if (
                                    value === '' ||
                                    numericValue < totalPositiveMarks
                                ) {
                                    setData('passing_marks', value);
                                    setPassingMarksError('');
                                } else {
                                    setPassingMarksError(
                                        `Passing marks must be less than ${totalPositiveMarks} (total positive marks)`,
                                    );
                                }
                            }
                        }}
                        inputMode="decimal"
                        placeholder=""
                        maxLength={5}
                    />
                    <InputError
                        message={errors.passing_marks || passingMarksError}
                        className="mt-2"
                    />
                </div>
            </div>
            <div
                className="mb-10"
                ref={(el) => (fieldRefs.current['total_positive_marks'] = el)}
            >
                <TextInput
                    name="total_positive_marks"
                    type="hidden"
                    value={totalPositiveMarks}
                />
                <p>Total Marks: {totalPositiveMarks}</p>
            </div>
        </>
    );
}
