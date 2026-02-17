<?php

declare(strict_types=1);

namespace App\Notifications\Admin;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class SubAdminInviteNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(public $name, public $email, public $password)
    {
        //
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     *
     * @param  mixed  $notifiable
     * @return \Illuminate\Notifications\Messages\MailMessage
     */
    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your Sub-Admin Account Has Been Created')
            ->markdown('mail.admin.subadmin-invite-notification', [
                'name' => $this->name,
                'email' => $this->email,
                'password' => $this->password,
            ])
            ->line('Your Sub-Admin Account Has Been Created')
            ->line('Here is the credentials to login:')
            ->action('Login Now', route('admin.login'));
    }
}
