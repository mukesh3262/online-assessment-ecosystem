<?php

declare(strict_types=1);

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote')->hourly();

// Schedule exam status updates every minute
Schedule::command('command:exam-status-update')
    ->everyMinute()
    ->withoutOverlapping()
    ->description('Update exam statuses from scheduled to active to completed');

// Schedule exam ranks calculation every 5 minutes
Schedule::command('command:exam-ranks-update')
    ->everyFiveMinutes()
    ->withoutOverlapping()
    ->description('Calculate exam ranks for completed exams');
