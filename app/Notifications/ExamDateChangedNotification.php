<?php

declare(strict_types=1);

namespace App\Notifications;

use App\Models\Exam;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;

class ExamDateChangedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public Exam $exam,
        public string $oldStartDate,
        public string $oldEndDate,
        public string $newStartDate,
        public string $newEndDate
    ) {
        //
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Important: Exam Schedule Changed - ' . $this->exam->name)
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('The schedule for the following exam has been changed:')
            ->line('**Exam:** ' . $this->exam->name)
            ->line('**Previous Schedule:**')
            ->line('Start: ' . date('d M Y, h:i A', strtotime($this->oldStartDate)))
            ->line('End: ' . date('d M Y, h:i A', strtotime($this->oldEndDate)))
            ->line('**New Schedule:**')
            ->line('Start: ' . date('d M Y, h:i A', strtotime($this->newStartDate)))
            ->line('End: ' . date('d M Y, h:i A', strtotime($this->newEndDate)))
            ->action('View Exam Details', url('/exams/' . $this->exam->uuid))
            ->line('Please make note of this change and ensure you are available for the new exam schedule.')
            ->line('If you have any questions, please contact your administrator.')
            ->salutation('Best regards, ' . config('app.name') . ' Team');
    }

    /**
     * Get the array representation of the notification for database storage.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'exam_id' => $this->exam->id,
            'exam_uuid' => $this->exam->uuid,
            'exam_name' => $this->exam->name,
            'type' => 'exam_date_changed',
            'message' => 'The schedule for exam "' . $this->exam->name . '" has been changed.',
            'old_start_date' => $this->oldStartDate,
            'old_end_date' => $this->oldEndDate,
            'new_start_date' => $this->newStartDate,
            'new_end_date' => $this->newEndDate,
        ];
    }
}