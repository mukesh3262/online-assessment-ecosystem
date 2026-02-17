<?php

namespace App\Http\Controllers\Frontend;

use App\Enum\ExamTypeEnum;
use App\Enum\ResultRankEnum;
use App\Http\Controllers\Controller;
use App\Http\Resources\Frontend\ExamAttendeeResource;
use App\Http\Resources\Frontend\ExamDetailsResource;
use App\Http\Resources\Frontend\QuestionResource;
use App\Models\Exam;
use App\Models\ExamAttemptAnswer;
use App\Models\ExamAttendee;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Pipelines\Frontend\Common\SortPipeline;
use App\Pipelines\Frontend\Exam\FilterPipeline;
use Illuminate\Pipeline\Pipeline;
use Barryvdh\DomPDF\Facade\Pdf;
use DB;

class ResultRankController extends Controller
{
    public function index(Request $request)
    {
        $userId = Auth::id();
    
        $query = ExamAttendee::with('exam')
            ->where('user_id', $userId)
            ->where('exam_submitted', ExamAttendee::EXAM_SUBMITTED);
        
        // 🔍 Apply search
        if ($request->has('search') && !empty($request->search)) {
            $searchTerm = $request->search;
            $query->whereHas('exam', function ($q) use ($searchTerm) {
                $q->where('name', 'LIKE', "%{$searchTerm}%");
            });
        }   

        $sort = $request->sort ?? ['updated_at' => 'desc'];
        $query = app(Pipeline::class)
            ->send($query)
            ->through([
                new FilterPipeline($request->filters),
                new SortPipeline($sort),
            ])
            ->thenReturn();
    
        $paginatedExams = $query->paginate(config('utility.pagination.per_page'));
        $sortData = ResultRankEnum::toArray();
        $examType = ExamTypeEnum::toArray();

        return inertia('Frontend/ResultAndRank/List', [
            'result' => ExamAttendeeResource::collection($paginatedExams->items()),
            'pagination' => $paginatedExams->toArray(),
            'sortData' => $sortData,
            'examType' => $examType,
        ]);
    }


    public function resultDetails(ExamAttendee $examAttendee){
        $answers = ExamAttemptAnswer::where('exam_attendee_id', $examAttendee->id)
                ->get()
                ->keyBy('question_id')
                ->map(function ($answer) {
                    return [
                        'question_id' => $answer->question_id,
                        'given_text_answer' => $answer->given_text_answer,
                        'given_option_ids' =>json_decode($answer->given_option_id, true),
                        'is_attempted' => $answer->is_attempted,
                        'is_answered' => $answer->is_answered,
                        'marked_for_review' => $answer->marked_for_review,
                        'question_type' => $answer->question_type,
                        'is_correct' => $answer->is_correct,
                        'correct_answer' => $answer->correct_answer,
                        'time_spent' => $answer->time_spent,
                        'marks_obtained' => $answer->marks_obtained
                    ];
                });

        $exam = $examAttendee->exam;
        $questions = $examAttendee->exam->questions()
        ->select(['questions.id', 'questions.uuid', 'code', 'type', 'question', 'exam_questions.not_attempted_marks', 'solution'])
        ->with([
            'options' => function ($query) {
                $query->select(['id', 'uuid', 'question_id', 'option', 'type', 'order', 'is_correct']);
            },
            'answer' => function ($query) {
                $query->select(['id', 'uuid', 'question_id', 'answer', 'alternative_answer']);
            },
        ])
        ->get();

        return inertia('Frontend/ResultAndRank/Solution',[
            'exam' => new ExamDetailsResource($exam),
            'questions' => QuestionResource::collection($questions)->resolve(),
            'answers' => $answers,
            'examAttendeeId' => $examAttendee->uuid
        ]);
    }

    public function scoreCard(ExamAttendee $examAttendee){

        $result = (new ExamAttendeeResource($examAttendee))->toArray(request());
        $subjectMarks = ExamAttemptAnswer::with(['question.subject'])
            ->where('exam_attendee_id', $examAttendee->id)
            ->where('is_correct', true)
            ->get()
            ->groupBy(function ($answer) {
                return $answer->question->subject->id;
            })
            ->map(function ($group) {
                return [
                    'subject_id' => $group->first()->question->subject->id,
                    'subject_name' => $group->first()->question->subject->name,
                    'total_marks' => (float) $group->sum('marks_obtained'),
                ];
            })
            ->values();

        $percentage = (float) $result['percentage'];
        if ($percentage >= 90) {
            $result['performance_remark'] = 'Excellent';
        } elseif ($percentage >= 75) {
            $result['performance_remark'] = 'Very Good';
        } elseif ($percentage >= 60) {
            $result['performance_remark'] = 'Good';
        } elseif ($percentage >= 40) {
            $result['performance_remark'] = 'Needs Improvement';
        } else {
            $result['performance_remark'] = 'Poor';
        }

        if($result['score'] < $result['exam_passing_marks']){
            $result['passing_result'] = 'Fail';
        }else{
            $result['passing_result'] = 'Pass';
        }

        $pdf = Pdf::loadView('pdf.scorecard', compact('result', 'subjectMarks'))->setOption('isRemoteEnabled', true);
        return $pdf->stream("scorecard_{$examAttendee->uuid}.pdf");
    }
}
