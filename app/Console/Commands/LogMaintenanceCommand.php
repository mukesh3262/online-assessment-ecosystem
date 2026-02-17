<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use ZipArchive;

class LogMaintenanceCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'logs:maintain 
                            {--compress : Compress old log files}
                            {--clean : Remove old log files}
                            {--days=30 : Number of days to keep logs}
                            {--archive : Archive logs to storage}
                            {--analyze : Analyze log patterns and generate report}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Maintain log files with rotation, compression, and cleanup';

    /**
     * Log directories to maintain
     */
    protected array $logDirectories = [
        'csv_import',
        'performance',
        'errors',
        'activity',
        'alerts',
    ];

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Starting log maintenance...');
        
        $days = (int) $this->option('days');
        $compress = $this->option('compress');
        $clean = $this->option('clean');
        $archive = $this->option('archive');
        $analyze = $this->option('analyze');
        
        // Process each log directory
        foreach ($this->logDirectories as $directory) {
            $this->processLogDirectory($directory, $days, $compress, $clean, $archive);
        }
        
        // Process main log files
        $this->processMainLogs($days, $compress, $clean, $archive);
        
        // Analyze logs if requested
        if ($analyze) {
            $this->analyzeLogs();
        }
        
        // Clean up empty directories
        $this->cleanupEmptyDirectories();
        
        $this->info('Log maintenance completed successfully!');
        
        return Command::SUCCESS;
    }

    /**
     * Process a specific log directory
     */
    protected function processLogDirectory(string $directory, int $days, bool $compress, bool $clean, bool $archive): void
    {
        $path = storage_path("logs/{$directory}");
        
        if (!File::exists($path)) {
            $this->warn("Directory {$path} does not exist, skipping...");
            return;
        }
        
        $this->info("Processing {$directory} logs...");
        
        $files = File::files($path);
        $stats = [
            'total' => count($files),
            'compressed' => 0,
            'archived' => 0,
            'deleted' => 0,
            'size_before' => 0,
            'size_after' => 0,
        ];
        
        foreach ($files as $file) {
            $stats['size_before'] += $file->getSize();
            
            // Skip already compressed files
            if ($file->getExtension() === 'gz' || $file->getExtension() === 'zip') {
                continue;
            }
            
            $fileAge = now()->diffInDays($file->getMTime());
            
            // Archive old files
            if ($archive && $fileAge > 7) {
                if ($this->archiveFile($file, $directory)) {
                    $stats['archived']++;
                }
            }
            
            // Compress old files
            if ($compress && $fileAge > 3 && $fileAge <= $days) {
                if ($this->compressFile($file)) {
                    $stats['compressed']++;
                }
            }
            
            // Clean very old files
            if ($clean && $fileAge > $days) {
                if ($this->deleteFile($file)) {
                    $stats['deleted']++;
                } else {
                    $stats['size_after'] += $file->getSize();
                }
            } else {
                $stats['size_after'] += $file->getSize();
            }
        }
        
        $this->displayStats($directory, $stats);
    }

    /**
     * Process main Laravel log files
     */
    protected function processMainLogs(int $days, bool $compress, bool $clean, bool $archive): void
    {
        $this->info('Processing main Laravel logs...');
        
        $logPath = storage_path('logs');
        $files = File::glob($logPath . '/*.log');
        
        foreach ($files as $file) {
            $fileInfo = new \SplFileInfo($file);
            $fileAge = now()->diffInDays($fileInfo->getMTime());
            
            // Skip today's log
            if (str_contains($file, date('Y-m-d'))) {
                continue;
            }
            
            if ($archive && $fileAge > 7) {
                $this->archiveFile($fileInfo, 'main');
            }
            
            if ($compress && $fileAge > 3 && $fileAge <= $days) {
                $this->compressFile($fileInfo);
            }
            
            if ($clean && $fileAge > $days) {
                $this->deleteFile($fileInfo);
            }
        }
    }

    /**
     * Compress a log file
     */
    protected function compressFile(\SplFileInfo $file): bool
    {
        try {
            $filePath = $file->getPathname();
            $compressedPath = $filePath . '.gz';
            
            // Skip if already compressed
            if (File::exists($compressedPath)) {
                return false;
            }
            
            // Read and compress file
            $data = File::get($filePath);
            $compressed = gzencode($data, 9);
            
            // Save compressed file
            File::put($compressedPath, $compressed);
            
            // Delete original file
            File::delete($filePath);
            
            $this->line("  Compressed: {$file->getFilename()}");
            
            // Log the compression
            Log::channel('performance')->info('Log file compressed', [
                'file' => $file->getFilename(),
                'original_size' => strlen($data),
                'compressed_size' => strlen($compressed),
                'compression_ratio' => round((1 - strlen($compressed) / strlen($data)) * 100, 2) . '%',
            ]);
            
            return true;
        } catch (\Exception $e) {
            $this->error("  Failed to compress {$file->getFilename()}: {$e->getMessage()}");
            return false;
        }
    }

    /**
     * Archive a log file to storage
     */
    protected function archiveFile(\SplFileInfo $file, string $category): bool
    {
        try {
            $date = date('Y-m', $file->getMTime());
            $archivePath = "archives/logs/{$category}/{$date}";
            $fileName = $file->getFilename();
            
            // Create archive directory if it doesn't exist
            Storage::makeDirectory($archivePath);
            
            // Copy file to archive
            $content = File::get($file->getPathname());
            Storage::put("{$archivePath}/{$fileName}", $content);
            
            $this->line("  Archived: {$fileName} to {$archivePath}");
            
            return true;
        } catch (\Exception $e) {
            $this->error("  Failed to archive {$file->getFilename()}: {$e->getMessage()}");
            return false;
        }
    }

    /**
     * Delete a log file
     */
    protected function deleteFile(\SplFileInfo $file): bool
    {
        try {
            File::delete($file->getPathname());
            $this->line("  Deleted: {$file->getFilename()}");
            return true;
        } catch (\Exception $e) {
            $this->error("  Failed to delete {$file->getFilename()}: {$e->getMessage()}");
            return false;
        }
    }

    /**
     * Analyze log patterns and generate report
     */
    protected function analyzeLogs(): void
    {
        $this->info('Analyzing log patterns...');
        
        $analysis = [
            'total_errors' => 0,
            'error_types' => [],
            'peak_hours' => [],
            'large_files' => [],
            'recommendations' => [],
        ];
        
        // Analyze error logs
        $errorPath = storage_path('logs/errors');
        if (File::exists($errorPath)) {
            $errorFiles = File::files($errorPath);
            foreach ($errorFiles as $file) {
                if ($file->getSize() > 10 * 1024 * 1024) { // Files larger than 10MB
                    $analysis['large_files'][] = [
                        'name' => $file->getFilename(),
                        'size' => $this->formatBytes($file->getSize()),
                    ];
                }
                
                // Sample analysis of error patterns (limited to prevent memory issues)
                if ($file->getExtension() === 'json' && $file->getSize() < 5 * 1024 * 1024) {
                    $this->analyzeErrorFile($file, $analysis);
                }
            }
        }
        
        // Generate recommendations
        if (count($analysis['large_files']) > 0) {
            $analysis['recommendations'][] = 'Consider more aggressive log rotation for large files';
        }
        
        if ($analysis['total_errors'] > 1000) {
            $analysis['recommendations'][] = 'High error count detected - investigate root causes';
        }
        
        // Save analysis report
        $reportPath = storage_path('logs/analysis_report_' . date('Y-m-d') . '.json');
        File::put($reportPath, json_encode($analysis, JSON_PRETTY_PRINT));
        
        $this->info("Analysis report saved to: {$reportPath}");
        $this->table(['Metric', 'Value'], [
            ['Total Errors', $analysis['total_errors']],
            ['Error Types', count($analysis['error_types'])],
            ['Large Files', count($analysis['large_files'])],
            ['Recommendations', count($analysis['recommendations'])],
        ]);
    }

    /**
     * Analyze a specific error file
     */
    protected function analyzeErrorFile(\SplFileInfo $file, array &$analysis): void
    {
        try {
            $content = File::get($file->getPathname());
            $lines = explode("\n", $content);
            
            foreach ($lines as $line) {
                if (empty($line)) continue;
                
                $data = json_decode($line, true);
                if ($data) {
                    $analysis['total_errors']++;
                    
                    // Track error types
                    $errorType = $data['error_type'] ?? 'unknown';
                    if (!isset($analysis['error_types'][$errorType])) {
                        $analysis['error_types'][$errorType] = 0;
                    }
                    $analysis['error_types'][$errorType]++;
                    
                    // Track peak hours
                    if (isset($data['datetime'])) {
                        $hour = date('H', strtotime($data['datetime']));
                        if (!isset($analysis['peak_hours'][$hour])) {
                            $analysis['peak_hours'][$hour] = 0;
                        }
                        $analysis['peak_hours'][$hour]++;
                    }
                }
            }
        } catch (\Exception $e) {
            $this->warn("Could not analyze file {$file->getFilename()}: {$e->getMessage()}");
        }
    }

    /**
     * Clean up empty directories
     */
    protected function cleanupEmptyDirectories(): void
    {
        $logPath = storage_path('logs');
        $directories = File::directories($logPath);
        
        foreach ($directories as $directory) {
            if (count(File::allFiles($directory)) === 0) {
                File::deleteDirectory($directory);
                $this->line("Removed empty directory: " . basename($directory));
            }
        }
    }

    /**
     * Display statistics for a directory
     */
    protected function displayStats(string $directory, array $stats): void
    {
        $this->table(
            ['Metric', 'Value'],
            [
                ['Directory', $directory],
                ['Total Files', $stats['total']],
                ['Compressed', $stats['compressed']],
                ['Archived', $stats['archived']],
                ['Deleted', $stats['deleted']],
                ['Size Before', $this->formatBytes($stats['size_before'])],
                ['Size After', $this->formatBytes($stats['size_after'])],
                ['Space Saved', $this->formatBytes($stats['size_before'] - $stats['size_after'])],
            ]
        );
    }

    /**
     * Format bytes to human readable
     */
    protected function formatBytes(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        $i = 0;
        
        while ($bytes >= 1024 && $i < count($units) - 1) {
            $bytes /= 1024;
            $i++;
        }
        
        return round($bytes, 2) . ' ' . $units[$i];
    }
}