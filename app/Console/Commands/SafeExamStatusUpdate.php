<?php

namespace App\Console\Commands;

use App\Models\Exam;
use App\Models\ExamAttemptAnswer;
use App\Models\ExamAttendee;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class SafeExamStatusUpdate extends Command
{
    protected $signature = 'command:safe-exam-status-update {--force : Force update even with active exams}';
    protected $description = 'Safely update exam statuses with active exam protection';

    public function handle()
    {
        $currentDateTime = now('Asia/Kolkata');
        Log::info("Safe exam status update started at: {$currentDateTime}");

        // Safety check: Don't update if there are active exams unless forced
        $activeExams = Exam::where('exam_status', Exam::EXAM_STATUS_ACTIVE)->count();
        
        if ($activeExams > 0 && !$this->option('force')) {
            $this->warn("⚠️  Skipping exam status update - {$activeExams} active exam(s) in progress");
            $this->info("Use --force flag only if you're sure it's safe");
            Log::warning("Exam status update skipped due to active exams", [
                'active_exams_count' => $activeExams,
                'current_time' => $currentDateTime->toISOString()
            ]);
            return 0;
        }

        if ($activeExams > 0) {
            $this->warn("⚠️  FORCED UPDATE: {$activeExams} active exam(s) in progress - proceeding with caution");
        }

        $exams = Exam::where('verification_status', Exam::STATUS_APPROVED)
            ->whereIn('exam_status', [Exam::EXAM_STATUS_SCHEDULED, Exam::EXAM_STATUS_ACTIVE])
            ->get();

        $scheduledToActive = 0;
        $activeToCompleted = 0;

        foreach ($exams as $exam) {
            $originalStatus = $exam->exam_status;

            // Transition from Scheduled to Active
            if (
                $exam->exam_status === Exam::EXAM_STATUS_SCHEDULED &&
                $currentDateTime >= $exam->start_date &&
                $currentDateTime <= $exam->end_date
            ) {
                $exam->exam_status = Exam::EXAM_STATUS_ACTIVE;
                $exam->save();
                $scheduledToActive++;
                
                Log::info("Exam transitioned to ACTIVE", [
                    'exam_id' => $exam->uuid,
                    'exam_name' => $exam->name,
                    'start_date' => $exam->start_date,
                    'end_date' => $exam->end_date,
                    'current_time' => $currentDateTime->toISOString()
                ]);
                continue;
            }

            // Transition from Active or Scheduled to Completed
            if (
                in_array($exam->exam_status, [Exam::EXAM_STATUS_ACTIVE, Exam::EXAM_STATUS_SCHEDULED]) &&
                $currentDateTime > $exam->end_date
            ) {
                // Extra safety: Add 5-minute buffer to prevent premature completion
                $bufferTime = $exam->end_date->copy()->addMinutes(5);
                
                if ($currentDateTime > $bufferTime) {
                    $this->storePendingAnswers($exam);
                    $exam->exam_status = Exam::EXAM_STATUS_COMPLETED;
                    $exam->save();
                    $activeToCompleted++;
                    
                    Log::info("Exam transitioned to COMPLETED", [
                        'exam_id' => $exam->uuid,
                        'exam_name' => $exam->name,
                        'original_status' => $originalStatus,
                        'end_date' => $exam->end_date,
                        'buffer_time' => $bufferTime,
                        'current_time' => $currentDateTime->toISOString()
                    ]);
                } else {
                    Log::info("Exam completion delayed due to buffer", [
                        'exam_id' => $exam->uuid,
                        'exam_name' => $exam->name,
                        'end_date' => $exam->end_date,
                        'buffer_time' => $bufferTime,
                        'current_time' => $currentDateTime->toISOString()
                    ]);
                }
            }
        }

        $this->info("✅ Exam status update completed:");
        $this->info("   📈 Scheduled → Active: {$scheduledToActive}");
        $this->info("   🏁 Active → Completed: {$activeToCompleted}");
        
        Log::info("Safe exam status update completed", [
            'scheduled_to_active' => $scheduledToActive,
            'active_to_completed' => $activeToCompleted,
            'current_time' => $currentDateTime->toISOString()
        ]);

        return 0;
    }

    private function storePendingAnswers($exam)
    {
        // Same logic as original command
        $attendees = $exam->examAttendees()->get();
        foreach ($attendees as $attendee) {
            $attendeeId = $attendee->id;
            $submittedAnswers = ExamAttemptAnswer::where('exam_attendee_id', $attendeeId)
                ->where('is_answered', true)
                ->get();
        
            $totalQuestions = $exam->questions()->count();
            $answeredCount = $submittedAnswers->count();
            $notAttemptedCount = $totalQuestions - $answeredCount;

            $attendee->update([
                'question_attempted' => $answeredCount,
                'question_not_attempted' => $notAttemptedCount,
                'exam_submitted' => true,
                'submitted_at' => now('Asia/Kolkata'),
            ]);
        }
    }
}