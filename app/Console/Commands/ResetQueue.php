<?php

namespace App\Console\Commands;

use App\Models\QuestionUpload;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ResetQueue extends Command
{
    protected $signature = 'queue:reset-stuck';
    protected $description = 'Reset stuck queue jobs and uploads';

    public function handle()
    {
        $this->info('Resetting stuck queue jobs...');
        
        // Count jobs before
        $jobsCount = DB::table('jobs')->count();
        $this->info("Jobs in queue: {$jobsCount}");
        
        // Clear stuck jobs
        if ($jobsCount > 0) {
            DB::table('jobs')->delete();
            $this->info("Cleared {$jobsCount} stuck jobs");
        }
        
        // Reset uploads stuck in queue
        $stuckUploads = QuestionUpload::where('status', 'in_queue')->get();
        
        foreach ($stuckUploads as $upload) {
            $this->info("Resetting upload: {$upload->name} (ID: {$upload->id})");
            $upload->update(['status' => 'failed']);
        }
        
        $this->info('Queue reset complete!');
        $this->info('You can now retry failed uploads or start the queue worker.');
        
        return 0;
    }
}