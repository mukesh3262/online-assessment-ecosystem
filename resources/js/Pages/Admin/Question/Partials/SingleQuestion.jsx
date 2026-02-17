import MathRenderer from '@/Components/Frontend/MathRenderer';

export default function SingleQuestion({
    index,
    question,
    questionType,
    options,
    positive_marks,
    negative_marks,
    length,
}) {
    return (
        <div className="w-full rounded-lg border bg-white p-4 shadow-md">
            <div className="mb-2 flex items-center justify-between border-b pb-2">
                <h3 className="font-semibold">
                    Question({index}/{length})
                </h3>
                <span className="rounded bg-gray-200 px-2 py-1 text-sm text-gray-700">
                    {positive_marks}/{negative_marks}
                </span>
            </div>
            <MathRenderer
                content={question}
                className="mb-4"
            />
            <div className="space-y-2">
                {questionType === 'mcq' &&
                    options.map((option, index) => (
                        <div
                            key={index}
                            className={`flex w-full items-center rounded-lg border border-gray-300 p-2 transition`}
                        >
                            <span className="mr-2 flex h-[25px] w-[25px] items-center justify-center rounded-full border border-solid border-gray-400 font-semibold">
                                {String.fromCharCode(65 + index)}
                            </span>

                            <MathRenderer
                                content={option.value}
                            />
                        </div>
                    ))}
                {questionType === 'blanks' && (
                    <>
                        <p>
                            <input
                                type="text"
                                className="block w-full rounded border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500"
                                placeholder="Your Answer"
                                disabled
                            />
                        </p>
                    </>
                )}
            </div>
        </div>
    );
}
