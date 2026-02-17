<?php

namespace App\Console\Commands;

use App\Models\Exam;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class FixPastExamStatuses extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'command:fix-past-exam-statuses';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'One-time command to fix existing past exams that still have scheduled status';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $currentDateTime = now('Asia/Kolkata');
        $this->info("Fixing past exam statuses at: {$currentDateTime}");

        // Find all approved exams that ended in the past but still have 'scheduled' status
        $pastExams = Exam::where('verification_status', Exam::STATUS_APPROVED)
            ->where('exam_status', Exam::EXAM_STATUS_SCHEDULED)
            ->where('end_date', '<', $currentDateTime)
            ->get();

        $fixedCount = 0;

        foreach ($pastExams as $exam) {
            // Update status to completed
            $exam->exam_status = Exam::EXAM_STATUS_COMPLETED;
            $exam->save();
            
            $fixedCount++;
            $this->line("Fixed exam: {$exam->name} (ID: {$exam->uuid}) - Status changed to completed");
            Log::info("Fixed past exam status: {$exam->uuid} changed from scheduled to completed");
        }

        if ($fixedCount > 0) {
            $this->info("Successfully fixed {$fixedCount} past exam(s) status from 'scheduled' to 'completed'");
        } else {
            $this->info("No past exams found that needed status fixing");
        }

        // Also check for exams that should be active right now
        $activeExams = Exam::where('verification_status', Exam::STATUS_APPROVED)
            ->where('exam_status', Exam::EXAM_STATUS_SCHEDULED)
            ->where('start_date', '<=', $currentDateTime)
            ->where('end_date', '>=', $currentDateTime)
            ->get();

        $activeCount = 0;

        foreach ($activeExams as $exam) {
            $exam->exam_status = Exam::EXAM_STATUS_ACTIVE;
            $exam->save();
            
            $activeCount++;
            $this->line("Fixed exam: {$exam->name} (ID: {$exam->uuid}) - Status changed to active");
            Log::info("Fixed active exam status: {$exam->uuid} changed from scheduled to active");
        }

        if ($activeCount > 0) {
            $this->info("Successfully fixed {$activeCount} exam(s) status from 'scheduled' to 'active'");
        }

        $this->info("Past exam status fix completed!");
        return 0;
    }
}