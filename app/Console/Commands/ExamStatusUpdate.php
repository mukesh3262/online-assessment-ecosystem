<?php

namespace App\Console\Commands;

use App\Models\Exam;
use App\Models\ExamAttemptAnswer;
use App\Models\ExamAttendee;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ExamStatusUpdate extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'command:exam-status-update';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'This command automatically updates the exam status from scheduled to ongoing, and from ongoing to past';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $currentDateTime = now('Asia/Kolkata'); // Using India timezone explicitly
        Log::info("Exam status update started at: {$currentDateTime}");

        $exams = Exam::where('verification_status', Exam::STATUS_APPROVED)
            ->whereIn('exam_status', [Exam::EXAM_STATUS_SCHEDULED, Exam::EXAM_STATUS_ACTIVE])
            ->get();

        foreach ($exams as $exam) {

            // Transition from Scheduled to Active
            if (
                $exam->exam_status === Exam::EXAM_STATUS_SCHEDULED &&
                $currentDateTime >= $exam->start_date &&
                $currentDateTime <= $exam->end_date
            ) {
                
                $exam->exam_status = Exam::EXAM_STATUS_ACTIVE;
                $exam->save();
                Log::info("Exam ID {$exam->uuid} transitioned to ACTIVE.");
                continue;

            }

            // Transition from Active or Scheduled to Completed
            if (
                in_array($exam->exam_status, [Exam::EXAM_STATUS_ACTIVE, Exam::EXAM_STATUS_SCHEDULED]) &&
                $currentDateTime > $exam->end_date
            ) {
                $this->storePendingAnswers($exam);
                $exam->exam_status = Exam::EXAM_STATUS_COMPLETED;
                $exam->save();
                Log::info("Exam ID {$exam->uuid} transitioned to COMPLETED.");
            }
        }
    }

    public function storePendingAnswers($exam)
    {
        $attendees = $exam->examAttendees()->get();
        foreach ($attendees as $attendee) {
            $attendeeId = $attendee->id;
            $submittedAnswers = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)
                ->where('is_answered', true)
                ->get();
        
            $totalQuestions = $exam->questions()->count();
            $answeredCount = $submittedAnswers->count();
            $notAttemptedCount = $totalQuestions - $answeredCount;
        
            $attemptedCount = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)
                ->where('is_attempted', true)
                ->count();
        
            $markedForReviewCount = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)
                ->where('marked_for_review', true)
                ->count();
        
            $notAnsweredCount = $totalQuestions - $answeredCount;
        
            $correctCount = $submittedAnswers->where('is_correct', true)->count();
            $incorrectCount = $answeredCount - $correctCount;
        
            $positiveMarks = $submittedAnswers->where('is_correct', true)->sum('marks_obtained');
            $negativeMarks = $submittedAnswers->where('is_correct', false)->sum('marks_obtained');
        
            if ($exam->is_marking_by_exam) {
                $notAttemptedMarks = $notAttemptedCount * $exam->not_attempted_marks;
                $totalMarks = $totalQuestions * $exam->positive_marks;
            } else {
                $notAttemptedMarks = $exam->examQuestions()
                    ->whereNotIn('question_id', $submittedAnswers->pluck('question_id'))
                    ->sum('not_attempted_marks');
                $totalMarks = $exam->examQuestions()->sum('positive_marks');
            }
        
            $finalScore = $positiveMarks + $negativeMarks + $notAttemptedMarks;
            $percentage = $totalMarks > 0 ? round(($finalScore / $totalMarks) * 100, 2) : 0;
            $timeTaken = $submittedAnswers->sum('time_spent');
            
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
    }
}
