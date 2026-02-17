<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class MonitorImportsQueue extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'queue:monitor-imports {--failed : Show failed jobs}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Monitor the imports queue for question upload jobs';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        if ($this->option('failed')) {
            $this->showFailedJobs();
            return;
        }

        $this->showPendingJobs();
        $this->showProcessingJobs();
        $this->showQueueStats();
    }

    private function showPendingJobs(): void
    {
        $pendingJobs = DB::table('jobs')
            ->where('queue', 'imports')
            ->whereNull('reserved_at')
            ->count();

        $this->info("📋 Pending Jobs in 'imports' queue: {$pendingJobs}");

        if ($pendingJobs > 0) {
            $jobs = DB::table('jobs')
                ->where('queue', 'imports')
                ->whereNull('reserved_at')
                ->select('id', 'payload', 'created_at', 'attempts')
                ->limit(5)
                ->get();

            $this->table(
                ['ID', 'Job Type', 'Created At', 'Attempts'],
                $jobs->map(function ($job) {
                    $payload = json_decode($job->payload, true);
                    $jobType = $payload['displayName'] ?? 'Unknown';
                    return [
                        $job->id,
                        $jobType,
                        $job->created_at,
                        $job->attempts,
                    ];
                })
            );
        }
    }

    private function showProcessingJobs(): void
    {
        $processingJobs = DB::table('jobs')
            ->where('queue', 'imports')
            ->whereNotNull('reserved_at')
            ->count();

        $this->info("🔄 Currently Processing Jobs: {$processingJobs}");

        if ($processingJobs > 0) {
            $jobs = DB::table('jobs')
                ->where('queue', 'imports')
                ->whereNotNull('reserved_at')
                ->select('id', 'payload', 'reserved_at', 'attempts')
                ->get();

            $this->table(
                ['ID', 'Job Type', 'Started At', 'Attempts'],
                $jobs->map(function ($job) {
                    $payload = json_decode($job->payload, true);
                    $jobType = $payload['displayName'] ?? 'Unknown';
                    return [
                        $job->id,
                        $jobType,
                        $job->reserved_at,
                        $job->attempts,
                    ];
                })
            );
        }
    }

    private function showFailedJobs(): void
    {
        $failedJobs = DB::table('failed_jobs')
            ->where('queue', 'imports')
            ->count();

        $this->error("❌ Failed Jobs in 'imports' queue: {$failedJobs}");

        if ($failedJobs > 0) {
            $jobs = DB::table('failed_jobs')
                ->where('queue', 'imports')
                ->select('id', 'uuid', 'payload', 'failed_at')
                ->orderBy('failed_at', 'desc')
                ->limit(5)
                ->get();

            $this->table(
                ['ID', 'UUID', 'Job Type', 'Failed At'],
                $jobs->map(function ($job) {
                    $payload = json_decode($job->payload, true);
                    $jobType = $payload['displayName'] ?? 'Unknown';
                    return [
                        $job->id,
                        substr($job->uuid, 0, 8) . '...',
                        $jobType,
                        $job->failed_at,
                    ];
                })
            );

            $this->info('To retry failed jobs, run: php artisan queue:retry all');
        }
    }

    private function showQueueStats(): void
    {
        $totalJobs = DB::table('jobs')->where('queue', 'imports')->count();
        $oldestJob = DB::table('jobs')
            ->where('queue', 'imports')
            ->whereNull('reserved_at')
            ->orderBy('created_at')
            ->first();

        $this->info('');
        $this->info('📊 Queue Statistics:');
        $this->info("Total jobs in imports queue: {$totalJobs}");
        
        if ($oldestJob) {
            $age = now()->diffForHumans($oldestJob->created_at);
            $this->info("Oldest pending job: {$age}");
        }

        // Memory usage info
        $memoryUsage = memory_get_usage(true) / 1024 / 1024;
        $memoryPeak = memory_get_peak_usage(true) / 1024 / 1024;
        $this->info(sprintf('Memory: %.2f MB (Peak: %.2f MB)', $memoryUsage, $memoryPeak));
        
        $this->info('');
        $this->comment('To process the imports queue, run:');
        $this->comment('php artisan queue:work --queue=imports --memory=1024 --timeout=3600');
    }
}