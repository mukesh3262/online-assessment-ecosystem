<?php

namespace App\Jobs;

use App\Mail\ContactUsMail;
use App\Helpers\SiteSettingHelper;
use Illuminate\Bus\Queueable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Queue\SerializesModels;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;

class SendContactUsMail implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $name, $email, $message;

    public function __construct($name, $email, $message)
    {
        $this->name = $name;
        $this->email = $email;
        $this->message = $message;
    }

    public function handle()
    {
        // Get contact email from site settings
        $contactEmail = SiteSettingHelper::getContactEmail();

        Mail::to($contactEmail)
            ->send(new ContactUsMail($this->name, $this->email, $this->message));
    }
}
