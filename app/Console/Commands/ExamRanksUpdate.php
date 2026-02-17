<?php

namespace App\Console\Commands;

use App\Models\Exam;
use App\Models\ExamAttendee;
use App\Models\Notification;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ExamRanksUpdate extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'command:exam-ranks-update';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Update students ranks after finishing exams';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $currentDateTime = now();
        Log::info("Started calculating ranks at: {$currentDateTime}");

        $exams = Exam::where('verification_status', Exam::STATUS_APPROVED)
            ->where('exam_status', Exam::EXAM_STATUS_COMPLETED)
            ->where('is_rank_calculated', false)
            ->get();

        foreach ($exams as $exam) {
            DB::transaction(function () use ($exam) {
                $this->calculateRank($exam->id);
    
                $exam->is_rank_calculated = true;
                $exam->save();
            });
    
            Log::info("Ranks calculated for exam ID: {$exam->uuid}");
        }
    
        return 0;
    }
    
    private function calculateRank($examId)
    {

        $attendees = ExamAttendee::where('exam_id', $examId)
            ->orderByDesc('score')
            ->get();

        $rank = 1;
        $previousScore = null;
        $previousRank = 1;
    
        $updateData = [];
        $notificationData = [];

        foreach ($attendees as $attendee) {
            if ($attendee->score === $previousScore) {
                $updateData[$attendee->id] = $previousRank;
            } else {
                $updateData[$attendee->id] = $rank;
            }
            $notificationData[$attendee->id] = $attendee->user_id;
            $previousScore = $attendee->score;
            $previousRank = $updateData[$attendee->id];
            $rank++;
        }
    
        if (!empty($updateData)) {
            $this->bulkUpdateRanks($updateData);
        }

        $this->sendNotification($notificationData);
    }
    
    private function bulkUpdateRanks(array $updateData)
    {
        $ids = array_keys($updateData);
    
        $caseStatements = [];
        foreach ($updateData as $id => $rank) {
            $caseStatements[] = "WHEN id = {$id} THEN {$rank}";
        }
    
        $caseSql = implode(' ', $caseStatements);
    
        $query = "
            UPDATE exam_attendees
            SET `rank` = CASE
                {$caseSql}
            END
            WHERE id IN (" . implode(',', $ids) . ")
        ";
    
        DB::statement($query);

    }

    private function sendNotification($data) {
        $attendeeIds = array_keys($data);
        $notifications = collect($attendeeIds)->map(function ($targetId) use ($data) {
            $userId = $data[$targetId];
            return [
                'uuid' => Str::uuid(),
                'receiver_type' => Notification::STUDENT,
                'receiver_id' => $userId,
                'target_id' => $targetId,
                'target_type' => Notification::RESULT_PUBLISH,
                'title' => "Result Published!",
                'message' => "Your latest exam result is now available. Check your performance.",
                'is_read' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        })->toArray();
        
        Notification::upsert(
            $notifications,
            ['receiver_type', 'receiver_id', 'target_type', 'target_id'], // Unique keys
            ['title', 'message', 'is_read', 'updated_at'] // Columns to update if matched
        );
    }
}
