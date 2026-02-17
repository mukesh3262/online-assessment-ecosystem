<?php

namespace App\Console\Commands;

use App\Models\QuestionUpload;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class MonitorQueue extends Command
{
    protected $signature = 'queue:monitor';
    protected $description = 'Monitor queue status and uploads';

    public function handle()
    {
        $this->info('=== Queue Status Monitor ===');
        
        // Check jobs in queue
        $jobsCount = DB::table('jobs')->count();
        $failedCount = DB::table('failed_jobs')->count();
        
        $this->table(['Metric', 'Count'], [
            ['Jobs in Queue', $jobsCount],
            ['Failed Jobs', $failedCount],
        ]);
        
        // Check recent uploads
        $uploads = QuestionUpload::select('id', 'name', 'status', 'total_rows', 'successful_rows', 'failed_rows', 'created_at')
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();
            
        if ($uploads->count() > 0) {
            $this->info("\n=== Recent Uploads ===");
            
            $uploadData = [];
            foreach ($uploads as $upload) {
                $uploadData[] = [
                    $upload->id,
                    substr($upload->name, 0, 20) . (strlen($upload->name) > 20 ? '...' : ''),
                    $upload->status,
                    $upload->total_rows ?? 'N/A',
                    $upload->successful_rows ?? 'N/A',
                    $upload->failed_rows ?? 'N/A',
                    $upload->created_at->format('M j, H:i')
                ];
            }
            
            $this->table(
                ['ID', 'Name', 'Status', 'Total', 'Success', 'Failed', 'Created'],
                $uploadData
            );
        }
        
        // Status summary
        $statusCounts = QuestionUpload::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get();
            
        if ($statusCounts->count() > 0) {
            $this->info("\n=== Status Summary ===");
            $statusData = [];
            foreach ($statusCounts as $status) {
                $statusData[] = [$status->status, $status->count];
            }
            $this->table(['Status', 'Count'], $statusData);
        }
        
        return 0;
    }
}