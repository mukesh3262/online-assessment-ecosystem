import MathRenderer from '@/Components/Frontend/MathRenderer';

export default function QuestionPreview({
    question,
    questionType,
    options,
    answer,
}) {
    return (
        <div className="w-full">
            {/* Question Section */}
            <div className="rounded-xl border border-gray-200 bg-gradient-to-br from-blue-50 to-indigo-50 p-6 shadow-lg dark:border-gray-700 dark:from-gray-800 dark:to-gray-900">
                <div className="mb-4 flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-white">
                        <span className="text-sm font-bold">Q</span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">Question</h3>
                    <div className="ml-auto">
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                            {questionType === 'mcq' ? 'Multiple Choice' : 'Fill in the Blanks'}
                        </span>
                    </div>
                </div>
                
                <div className="rounded-lg bg-white p-4 shadow-sm dark:bg-gray-800">
                    <MathRenderer
                        content={question}
                        className="text-base leading-relaxed text-gray-700 dark:text-gray-300"
                    />
                </div>
            </div>

            {/* Options/Answer Section */}
            {questionType === 'mcq' && (
                <div className="mt-6">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white">
                            <span className="text-sm font-bold">A</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white">Answer Options</h3>
                    </div>
                    
                    <div className="grid gap-3">
                        {options.map((option, index) => (
                            <div
                                key={index}
                                className={`group relative flex items-center rounded-xl border-2 p-4 transition-all ${
                                    option.is_correct 
                                        ? 'border-green-500 bg-green-50 shadow-green-100 dark:border-green-400 dark:bg-green-900/20' 
                                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800'
                                }`}
                            >
                                <div className={`mr-4 flex h-10 w-10 items-center justify-center rounded-full border-2 font-bold transition-colors ${
                                    option.is_correct
                                        ? 'border-green-500 bg-green-500 text-white'
                                        : 'border-gray-300 bg-gray-50 text-gray-600 group-hover:border-gray-400'
                                }`}>
                                    {String.fromCharCode(65 + index)}
                                </div>

                                <div className="flex-1">
                                    <MathRenderer
                                        content={option.value}
                                        className="text-base text-gray-700 dark:text-gray-300"
                                    />
                                </div>

                                {option.is_correct && (
                                    <div className="ml-4 flex items-center gap-2 text-green-600">
                                        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-sm font-medium">Correct Answer</span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {questionType === 'blanks' && (
                <div className="mt-6">
                    <div className="mb-4 flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-500 text-white">
                            <span className="text-sm font-bold">A</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white">Answer Details</h3>
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
                            <div className="mb-2 flex items-center gap-2">
                                <svg className="h-5 w-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <strong className="text-green-800 dark:text-green-200">Correct Answer:</strong>
                            </div>
                            <MathRenderer
                                content={answer.correct_answer}
                                className="text-base text-green-700 dark:text-green-300"
                            />
                        </div>

                        {answer.alternative_answer && (
                            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
                                <div className="mb-2 flex items-center gap-2">
                                    <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                    </svg>
                                    <strong className="text-blue-800 dark:text-blue-200">Alternative Answer:</strong>
                                </div>
                                <MathRenderer
                                    content={answer.alternative_answer}
                                    className="text-base text-blue-700 dark:text-blue-300"
                                />
                            </div>
                        )}

                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
                            <div className="flex items-center gap-2">
                                <svg className="h-5 w-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                                </svg>
                                <strong className="text-gray-700 dark:text-gray-300">Case Sensitive:</strong>
                                <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                                    answer.case_sensitive 
                                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                                        : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                }`}>
                                    {answer.case_sensitive ? 'Yes' : 'No'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
