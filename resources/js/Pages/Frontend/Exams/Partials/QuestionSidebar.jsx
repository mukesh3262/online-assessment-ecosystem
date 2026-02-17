export default function QuestionSidebar({
    questions,
    setCurrentQuestionIndex,
    handleNextQuestion,
    setSubmitModal,
    getAnswerStats,
    answersMap,
    examAttendeeId = null,
}) {
    return (
        <div className="w-full lg:w-5/12 xl:w-4/12">
            <div className="flex max-h-full flex-col rounded-xl border border-gray-50 bg-gray-25 px-4 py-5 md:rounded-2xl lg:sticky lg:top-[150px] lg:mb-0 lg:rounded-[20px]">
                <div className='relative mb-4 pb-2 font-semibold text-gray-500 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-[40px] after:bg-blue-400 after:content-[""] sm:mb-5 lg:mb-6'>
                    Questions
                </div>
                <div className="space-y-3 border-b border-gray-50 pb-4 sm:space-y-4 sm:pb-5 lg:pb-6">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <span className="h-5 w-5 rounded bg-gray-50 sm:h-6 sm:w-6"></span>
                            <p>Not Attempted</p>
                        </div>
                        <div className="text-base font-normal lg:leading-5">
                            {getAnswerStats().notAttempted}
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <span className="h-5 w-5 rounded bg-orange-100 sm:h-6 sm:w-6"></span>
                            <p>Not Answered</p>
                        </div>
                        <div className="text-base font-normal lg:leading-5">
                            {getAnswerStats().notAnswered}
                        </div>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <span className="h-5 w-5 rounded bg-green-500 sm:h-6 sm:w-6"></span>
                            <p>Answered</p>
                        </div>
                        <div className="text-base font-normal lg:leading-5">
                            {getAnswerStats().answered}
                        </div>
                    </div>
                    {!examAttendeeId && (
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <span className="h-5 w-5 rounded bg-purple-200 sm:h-6 sm:w-6"></span>
                                <p>Marked for Review</p>
                            </div>
                            <div className="text-base font-normal lg:leading-5">
                                {getAnswerStats().markedForReview}
                            </div>
                        </div>
                    )}
                </div>
                {/* <div className='flex flex-wrap mt-4 sm:mt-5 lg:mt-6 gap-3'>
                                    <div className='min-w-8 sm:min-w-10 md:min-w-12 lg:min-w-[55px] min-h-8 sm:min-h-10 md:min-h-12 lg:min-h-[55px] bg-orange-100'>1</div>
                                </div> */}

                <div className="mt-4 grid grid-cols-9 gap-3 overflow-y-auto pr-1 sm:mt-5 sm:grid-cols-9 md:grid-cols-9 lg:mt-6 lg:grid-cols-6 xl:grid-cols-5 2xl:grid-cols-6 mobile:grid-cols-8 smallmobile:grid-cols-6">
                    {questions.map((question, index) => {
                        let bgColor = 'bg-gray-50'; // Default: Not attempted

                        const answer = answersMap[question.id];

                        if (!examAttendeeId) {
                            if (answer?.marked_for_review) {
                                bgColor = 'bg-purple-200';
                            } else if (answer?.is_answered) {
                                bgColor = 'bg-green-500';
                            } else if (answer?.is_attempted) {
                                bgColor = 'bg-orange-100';
                            }
                        } else {
                            if (answer?.is_answered) {
                                bgColor = 'bg-green-500';
                            } else if (
                                !answer?.is_answered &&
                                answer?.is_attempted
                            ) {
                                bgColor = 'bg-orange-100';
                            }
                        }

                        return (
                            <button
                                key={question.id}
                                className={`flex aspect-square items-center justify-center rounded-md text-base font-medium text-gray-800 hover:bg-gray-300 hover:text-white sm:text-base md:text-lg lg:rounded-xl xl:text-xl xl:leading-6 ${bgColor}`}
                                onClick={() => {
                                    setCurrentQuestionIndex(index);
                                    if (!examAttendeeId) {
                                        handleNextQuestion('submit');
                                    }
                                }}
                            >
                                {index + 1}
                            </button>
                        );
                    })}
                </div>
                <div className="mt-4 sm:mt-5 lg:mt-6">
                    <button
                        onClick={() => {
                            if (examAttendeeId) {
                                window.open(
                                    route('score-card', examAttendeeId),
                                    '_blank',
                                );
                            } else {
                                handleNextQuestion('submit');
                                setSubmitModal(true);
                            }
                        }}
                        type="button"
                        className="flex w-full items-center justify-center whitespace-nowrap rounded-lg bg-blue-400 px-2 py-3 text-xs font-semibold text-white hover:bg-blue-300 sm:text-lg md:rounded-xl md:px-5 md:py-3 lg:py-3.5 xl:px-[27px] xl:py-3.5"
                    >
                        {examAttendeeId ? 'View Scorecard' : 'Submit'}
                    </button>
                </div>
            </div>
        </div>
    );
}
