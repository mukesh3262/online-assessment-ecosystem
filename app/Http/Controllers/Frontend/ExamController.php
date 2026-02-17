<?php

namespace App\Http\Controllers\Frontend;

use App\Enum\ExamSortByFilterEnum;
use App\Enum\ExamStatusEnum;
use App\Enum\ExamTypeEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Frontend\ExamAttendeeResource;
use App\Http\Resources\Frontend\ExamDetailsResource;
use App\Http\Resources\Frontend\ExamResource;
use App\Models\Exam;
use App\Models\ExamAttemptAnswer;
use App\Models\ExamAttendee;
use App\Models\Faq;
use App\Models\Question;
use App\Models\QuestionAnswer;
use App\Models\QuestionOption;
use App\Pipelines\Frontend\Common\SortPipeline;
use App\Pipelines\Frontend\Exam\FilterPipeline;
use Illuminate\Http\Request;
use Illuminate\Pipeline\Pipeline;
use Illuminate\Support\Facades\Cache;

class ExamController extends Controller
{
    public function index(Request $request, $type)
    {
        $examStatusMap = ExamStatusEnum::routeToStatus();
        $examStatus = $examStatusMap[$type] ?? Exam::EXAM_STATUS_SCHEDULED;

        // Default filters
        $defaultFilters = [
            ['column' => 'exam_status', 'value' => $examStatus],
            ['column' => 'verification_status', 'value' => Exam::STATUS_APPROVED],
        ];

        // Merge and sanitize filters
        $mergedFilters = collect($defaultFilters)
            ->merge($request->filters ?? [])
            ->filter(fn($filter) => is_array($filter) && isset($filter['column']))
            ->unique(fn($filter) => $filter['column'])
            ->values()
            ->toArray();
            
        // Handle participation filter
        $showMyExamsOnly = $request->input('show_my_exams', auth()->check() ? 'true' : 'false') === 'true';
        
        // Base query - show all approved exams
        $examQuery = Exam::with(['examAttendees'])
            ->where('verification_status', Exam::STATUS_APPROVED);
            
        // If user is logged in and wants to see only their exams
        if (auth()->check() && $showMyExamsOnly) {
            $examQuery = $examQuery->whereHas('examAttendees', function ($query) {
                $query->where('user_id', auth()->id());
            });
        }
        
        $exams = app(Pipeline::class)->send($examQuery)
        ->through([
            new FilterPipeline($mergedFilters),
            new SortPipeline($request->sort),
        ])
        ->thenReturn()
        ->paginate(config('utility.pagination.front_exam_per_page'));

        // filter options
        $filterOptions = [
            'examTypes' => ExamTypeEnum::toArray(),
            'SortBy' => ExamSortByFilterEnum::toArray(),
            // 'ExamName' => ExamSortByNameFilterEnum::toArray(),
        ];

        return inertia('Frontend/Exams/View', [
            'currentPageType' => $type,
            'exams' => ExamResource::collection($exams),
            'filterOptions' => $filterOptions,
            'pagination' => $exams->toArray(),
            'showMyExamsOnly' => $showMyExamsOnly,
            'isAuthenticated' => auth()->check(),
        ]);
    }

    public function details($type, Exam $exam)
    {
        $FAQs = Faq::active()->get();
        return inertia('Frontend/Exams/Details', [
            'currentPageType' => $type,
            'exam' => new ExamDetailsResource($exam),
            'FAQs' => $FAQs,
            'modelType' => session('modelType')
        ]);
    }


    public function attempt($type, Exam $exam)
    {
        $userId = auth()->id();
        $currentDateTime = now('Asia/Kolkata');
        
        // Check if exam is accessible based on time, regardless of status
        if ($currentDateTime < $exam->start_date) {
            return redirect()->route('exams.details', [$type, $exam])->with('modelType', 'exam_not_started');
        }
        
        if ($currentDateTime > $exam->end_date) {
            return redirect()->route('exams.details', [$type, $exam])->with('modelType', 'exam_ended');
        }
        
        // Update exam status if needed (in case cron job hasn't run yet)
        if ($exam->exam_status === Exam::EXAM_STATUS_SCHEDULED && $currentDateTime >= $exam->start_date && $currentDateTime <= $exam->end_date) {
            $exam->exam_status = Exam::EXAM_STATUS_ACTIVE;
            $exam->save();
        }
        
        $ableToGiveExam  = $exam->examAttendees()
            ->where('user_id', $userId)
            ->exists();
        
        if (!$ableToGiveExam) {
            return redirect()->route('exams.details', [$type, $exam])->with('modelType', 'exam_not_assigned');
        }
        
        $examSubmitted = $exam->examAttendees()
            ->where('user_id', $userId)
            ->value('exam_submitted');

        if ($examSubmitted) {
            return redirect()->route('exams.submitted', [$type, $exam]);
        }
        
        $attendeeId = $exam->examAttendees()
            ->where('user_id', $userId)
            ->value('id');
    
        $alreadyStarted = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)->count();
        if(!$examSubmitted && $alreadyStarted > 0){
            $modelType = "paused";
        }else{
            $modelType = $attendeeId ? '' : 'not_authenticated';
        }

        if ($attendeeId) {

            $cacheKey = "exam_{$exam->id}_attendee_{$attendeeId}_questions";

            Cache::forget($cacheKey);
            $questions = Cache::remember($cacheKey, now()->addMinutes(120), function () use ($exam) {
                return $exam->questions()
                    ->select(['questions.id', 'questions.uuid', 'code', 'type', 'question'])
                    ->with([
                        'options' => function ($query) {
                            $query->select(['id', 'uuid', 'question_id', 'option', 'type', 'order']);
                        },
                    ])
                    ->get();
            }); 
            // Optional: Attempt first question
            $firstQuestionId = $questions->first()?->id;
            if ($firstQuestionId) {
                ExamAttemptAnswer::updateOrCreate(
                    [
                        'exam_attendee_id' => $attendeeId,
                        'question_id' => $firstQuestionId,
                    ],
                    [
                        'is_attempted' => true,
                        'answered_at' => now('Asia/Kolkata'),
                    ]
                );
            }
            
            $answers = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)
                ->get()
                ->keyBy('question_id')
                ->map(function ($answer) {
                    return [
                        'question_id' => $answer->question_id,
                        'given_text_answer' => $answer->given_text_answer,
                        'given_option_ids' => json_decode($answer->given_option_id, true),
                        'is_attempted' => $answer->is_attempted,
                        'is_answered' => $answer->is_answered,
                        'marked_for_review' => $answer->marked_for_review,
                        'question_type' => $answer->question_type,
                    ];
                });
            
            $tabChangeCount = $exam->examAttendees()->where('user_id', $userId)->value('tab_change_count');    
            return inertia('Frontend/Exams/OnGoing', [
                'currentPageType' => $type,
                'exam' => new ExamDetailsResource($exam),
                'questions' => $questions,
                'modelType' => $modelType,
                'initialAnswersMap' => $answers,
                'tabChangeCount' => $tabChangeCount
            ]);
        }

        // If user not authenticated to the exam
        return inertia('Frontend/Exams/OnGoing', [
            'currentPageType' => $type,
            'exam' => new ExamDetailsResource($exam),
            'modelType' => $modelType,
        ]);
    }

    public function storeAnswer(Request $request, Exam $exam)
    {
        $userId = auth()->id();

        // Get the attendee ID for the logged-in user
        $attendeeId = $exam->examAttendees()
            ->where('user_id', $userId)
            ->value('id');

        $now = now('Asia/Kolkata');

        // Calculate time spent since last answered question
        $lastAnswer = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)
            ->whereNotNull('answered_at')
            ->latest('answered_at')
            ->first();

        $timeSpent = $lastAnswer ? $now->diffInSeconds($lastAnswer->answered_at, true) : 0;

        // Check if answer already exists for this question
        $existingAnswer = ExamAttemptAnswer::where([
            'exam_attendee_id' => $attendeeId,
            'question_id' => $request->question_id,
        ])->first();

        // Add previously recorded time if applicable
        if ($existingAnswer) {
            $timeSpent += $existingAnswer->time_spent ?? 0;
        }

        // Evaluate correctness and get the correct answer
        $isCorrect = false;
        $correctAnswer = null;

        if ($request->question_type === 'blanks') {
            $answers = QuestionAnswer::where('question_id', $request->question_id)->get();
            $isCorrect = $answers->contains(function ($answer) use ($request) {
                $userAnswer = $request->given_text_answer;
                $mainAnswer = strip_tags($answer->answer);
                $altAnswer = strip_tags($answer->alternative_answer);
                
                if ($answer->is_case_sensitive) {
                    return $userAnswer === $mainAnswer || $userAnswer === $altAnswer;
                } else {
                    return strtolower($userAnswer) === strtolower($mainAnswer) ||
                        strtolower($userAnswer) === strtolower($altAnswer);
                }
            });
            $correctAnswer = QuestionAnswer::where('question_id', $request->question_id)->value('answer');
        } else {
            $givenOptionIds = is_array($request->given_option_ids) ? $request->given_option_ids : [$request->given_option_ids];
            $correctOptionIds = QuestionOption::where('question_id', $request->question_id)
                ->where('is_correct', 1)
                ->pluck('id')
                ->toArray();

            if($exam->is_partial_marks){
                $totalCorrectAnswers = count($correctOptionIds);
                $numCorrectSelected = count(array_intersect($correctOptionIds, $givenOptionIds));
                $wrongSelected = array_diff($givenOptionIds, $correctOptionIds);

                $isCorrect = count($wrongSelected) === 0 && $numCorrectSelected > 0;
            }else{
                $isCorrect = !array_diff($correctOptionIds, $givenOptionIds) && !array_diff($givenOptionIds, $correctOptionIds);
            }

            $correctAnswer = QuestionOption::where('question_id', $request->question_id)
            ->where('is_correct', 1)
            ->pluck('id')->implode(', ');
        }

        // Calculate marks
        if ($exam->is_marking_by_exam) {
            if($exam->is_partial_marks && $request->question_type === 'mcq'){
                $positiveMarks = floor(($numCorrectSelected / $totalCorrectAnswers) * $exam->positive_marks);
            } else {
                $positiveMarks = $exam->positive_marks;
            }

            $negativeMarks = $exam->negative_marks;
            $notAttemptedMarks = $exam->not_attempted_marks;

        } else {
             // Fetch per-question values
            $questionData = $exam->examQuestions()->where('question_id', $request->question_id)->first();
            if ($exam->is_partial_marks && $request->question_type === 'mcq') {
                $positiveMarks = floor(($numCorrectSelected / $totalCorrectAnswers) * $questionData->positive_marks);
            } else {
                $positiveMarks = $questionData->positive_marks;
            }
            $negativeMarks = $exam->examQuestions()->where('question_id', $request->question_id)->value('negative_marks');
            $notAttemptedMarks = $exam->examQuestions()->where('question_id', $request->question_id)->value('not_attempted_marks');
        }

        // Final Marks Calculation
        //$marksObtained = $request->is_answered ? ($isCorrect ? $positiveMarks : $negativeMarks) : $notAttemptedMarks;
        if ($request->is_answered) {
            if ($exam->is_partial_marks && $request->question_type === 'mcq') {
                if (count($wrongSelected) > 0) {
                    $marksObtained = $negativeMarks;
                } elseif ($numCorrectSelected > 0) {
                    $marksObtained = $positiveMarks;
                } else {
                    $marksObtained = $notAttemptedMarks;
                }
            } else {
                $marksObtained = $isCorrect ? $positiveMarks : $negativeMarks;
            }
        } else {
            $marksObtained = $notAttemptedMarks;
        }

        // Store or update the answer
        ExamAttemptAnswer::updateOrCreate(
            [
                'exam_attendee_id' => $attendeeId,
                'question_id' => $request->question_id,
            ],
            [
                'given_text_answer' => $request->given_text_answer ?? null,
                'given_option_id' => json_encode($request->given_option_ids ?? null),
                'is_attempted' => $request->is_attempted,
                'is_answered' => $request->is_answered,
                'marked_for_review' => $request->marked_for_review,
                'is_correct' => $isCorrect,
                'correct_answer' => $correctAnswer,
                'marks_obtained' => $marksObtained,
                'answered_at' => $now,
                'time_spent' => $timeSpent,
            ]
        );

        return back();
    }

    public function submit(Request $request, Exam $exam)
    {
        $userId = auth()->id();
    
        // Retrieve the attendee ID for the authenticated user
        $attendeeId = $exam->examAttendees()
            ->where('user_id', $userId)
            ->value('id');
    
        // Fetch all submitted answers by the attendee
        $submittedAnswers = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)->where('is_answered', true)->get();
        // Count total and categorized questions
        $totalQuestions = $exam->questions()->count();

        $answeredCount = $submittedAnswers->count();
        $notAttemptedCount = $totalQuestions - $answeredCount;
    
        $attemptedCount = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)->where('is_attempted', true)->count();
        $markedForReviewCount = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)->where('marked_for_review', true)->count();
        $notAnsweredCount = $totalQuestions - $answeredCount;
    
        // Evaluate correct and incorrect answers
        $correctCount = $submittedAnswers->where('is_correct', true)->count();
        $incorrectCount = $answeredCount - $correctCount;
    
        // Calculate marks
        $positiveMarks = $submittedAnswers->where('is_correct', true)->sum('marks_obtained');
        $negativeMarks = $submittedAnswers->where('is_correct', false)->sum('marks_obtained');
    
        // Calculate not attempted and total marks
        if ($exam->is_marking_by_exam) {
            $notAttemptedMarks = $notAttemptedCount * $exam->not_attempted_marks;
            $totalMarks = $totalQuestions * $exam->positive_marks;
        } else {
            $notAttemptedMarks = $exam->examQuestions()
                ->whereNotIn('question_id', $submittedAnswers->pluck('question_id'))
                ->sum('not_attempted_marks');
            $totalMarks = $exam->examQuestions()->sum('positive_marks');
        }
    
        // Final score and percentage
        $finalScore = $positiveMarks + $negativeMarks + $notAttemptedMarks;
        $percentage = $totalMarks > 0 ? round(($finalScore / $totalMarks) * 100, 2) : 0;
        $timeTaken = $submittedAnswers->sum('time_spent');
    
        // Update the exam attendee's result
        ExamAttendee::where('id', $attendeeId)->update([
            'questions'            => $totalQuestions,
            'attempted'            => $attemptedCount,
            'answered'             => $answeredCount,
            'not_answered'         => $notAnsweredCount,
            'marked_for_review'    => $markedForReviewCount,
            'correct_answers'      => $correctCount,
            'incorrect_answers'    => $incorrectCount,
            'positive_marks'       => $positiveMarks,
            'negative_marks'       => $negativeMarks,
            'not_attempted_marks'  => $notAttemptedMarks,
            'score'                => $finalScore,
            'total_score'          => $totalMarks,
            'percentage'           => $percentage,
            'time_taken'           => $timeTaken,
            'exam_submitted'       => true,
        ]);
    }

    public function submitted($type, Exam $exam){
        $attendee = $exam->examAttendees()->where('user_id', auth()->id())->first();

        return inertia('Frontend/Exams/Submitted', [
            'exam' => new ExamDetailsResource($exam),
            'currentPageType' => $type,
            'result' => ExamAttendeeResource::make($attendee),
        ]);
    }


    public function updateTabChangeCount(Request $request, Exam $exam)
    {
        $exam->examAttendees()
            ->where('user_id', auth()->id())
            ->update(['tab_change_count' => $request->change_count]);
    }
}
