<?php

declare(strict_types=1);

namespace App\Mail;

use App\Models\QuestionUpload;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class QuestionImportReportMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     */
    public function __construct(public $uploadId, public $notificationType = 'general')
    {
        //
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $subjects = [
            'complete_success' => 'Question Import Completed Successfully',
            'partial_success' => 'Question Import Completed with Warnings',
            'validation_failed' => 'Question Import Failed - Validation Errors',
            'system_error' => 'Question Import Failed - System Error',
            'job_failed' => 'Question Import Failed - Job Failure',
            'general' => 'Question Import Report',
        ];

        return new Envelope(
            subject: $subjects[$this->notificationType] ?? 'Question Import Report',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        $questionUpload = QuestionUpload::find($this->uploadId);

        return new Content(
            view: 'mail.admin.question-import-notification',
            with: [
                'questionUpload' => $questionUpload,
                'notificationType' => $this->notificationType,
                'isSuccess' => in_array($this->notificationType, ['complete_success', 'partial_success'], true),
                'hasErrors' => in_array($this->notificationType, ['validation_failed', 'system_error', 'job_failed'], true),
                'isPartialSuccess' => $this->notificationType === 'partial_success',
            ]
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
