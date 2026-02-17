<?php

namespace App\Console;

use App\Console\Commands\ExamStatusUpdate;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // Critical: Update exam statuses every minute for real-time accuracy
        $schedule->command('command:exam-status-update')
            ->everyMinute()
            ->withoutOverlapping()
            ->appendOutputTo(storage_path('logs/exam-status-updates.log'));

        // Update student ranks after exam completion (every 5 minutes)
        $schedule->command('command:exam-ranks-update')
            ->everyFiveMinutes()
            ->withoutOverlapping()
            ->appendOutputTo(storage_path('logs/exam-ranks-updates.log'));

        // Send exam reminders to students (every hour during business hours)
        $schedule->command('command:exam-reminder')
            ->hourly()
            ->between('06:00', '22:00') // Only during waking hours
            ->withoutOverlapping()
            ->appendOutputTo(storage_path('logs/exam-reminders.log'));

        // Monitor import queues (every 10 minutes)
        $schedule->command('imports:monitor')
            ->everyTenMinutes()
            ->withoutOverlapping()
            ->appendOutputTo(storage_path('logs/import-monitoring.log'));

        // Log maintenance and cleanup (daily at 2 AM)
        $schedule->command('logs:maintain --clean --days=30')
            ->daily()
            ->at('02:00')
            ->appendOutputTo(storage_path('logs/maintenance.log'));

        // Queue monitoring (every 5 minutes)
        $schedule->command('queue:monitor')
            ->everyFiveMinutes()
            ->withoutOverlapping();

        // Clear expired sessions (daily at 3 AM)
        $schedule->command('session:gc')
            ->daily()
            ->at('03:00');
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__.'/Commands');

        require base_path('routes/console.php');
    }
}