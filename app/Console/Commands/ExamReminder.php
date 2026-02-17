<?php

namespace App\Console\Commands;

use App\Models\Exam;
use App\Models\Notification;
use App\Models\Setting;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class ExamReminder extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'command:exam-reminder';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send exam reminder to students before the exam';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $reminderTime = Setting::where('key', 'exam_remind_notification_time')
            ->where('is_active', Setting::IS_ACTIVE)
            ->first()
            ->values ?? 30;

        $currentDateTime = now();
        $exams = Exam::where('verification_status', Exam::STATUS_APPROVED)
            ->where('exam_status', Exam::EXAM_STATUS_SCHEDULED)
            ->get();

        foreach ($exams as $exam) {
            $timeDiffInMinutes = (int) $currentDateTime->diffInMinutes($exam->start_date);
            
            if ($timeDiffInMinutes === $reminderTime) {
                $attendeeIds = $exam->attendees()->pluck('user_id')->toArray();
                $notifications = collect($attendeeIds)->map(function ($userId) use ($exam, $reminderTime) {
                    return [
                        'uuid' => Str::uuid(),
                        'receiver_type' => Notification::STUDENT,
                        'receiver_id' => $userId,
                        'target_type' => Notification::REMIND_EXAM,
                        'target_id' => $exam->id,
                        'title' => "Exam Reminder!",
                        'message' => "Your {$exam->name} {$exam->type} test starts in {$reminderTime} minutes. Get ready!",
                        'is_read' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                })->toArray();

                Notification::upsert(
                    $notifications,
                    ['receiver_type', 'receiver_id', 'target_type', 'target_id'],
                    ['title', 'message', 'is_read', 'updated_at']
                );
            }
        }
    }
}

