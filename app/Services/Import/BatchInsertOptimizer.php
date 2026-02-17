<?php

declare(strict_types=1);

namespace App\Services\Import;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Batch Insert Optimizer Service
 * 
 * Optimizes bulk database insert operations:
 * - Efficient batch processing
 * - Memory management
 * - Query optimization
 * - Performance monitoring
 */
class BatchInsertOptimizer
{
    private int $defaultBatchSize = 500;
    private int $maxBatchSize = 1000;
    private bool $useTransactions = true;
    private bool $disableIndexes = false;
    private array $performanceMetrics = [];

    /**
     * Insert large dataset in optimized batches
     *
     * @param string $table
     * @param array $data
     * @param array $options
     * @return array Insert results
     */
    public function batchInsert(string $table, array $data, array $options = []): array
    {
        $startTime = microtime(true);
        $batchSize = $this->calculateOptimalBatchSize($data, $options);
        
        Log::info('Starting optimized batch insert', [
            'table' => $table,
            'total_records' => count($data),
            'batch_size' => $batchSize
        ]);

        $results = [
            'inserted' => 0,
            'failed' => 0,
            'batches' => 0,
            'errors' => []
        ];

        try {
            // Prepare database for bulk insert
            $this->prepareDatabase($table);

            // Process data in chunks
            $chunks = array_chunk($data, $batchSize);
            
            foreach ($chunks as $index => $chunk) {
                $batchResult = $this->insertBatch($table, $chunk, $index + 1);
                
                $results['inserted'] += $batchResult['inserted'];
                $results['failed'] += $batchResult['failed'];
                $results['batches']++;
                
                if (!empty($batchResult['errors'])) {
                    $results['errors'] = array_merge($results['errors'], $batchResult['errors']);
                }

                // Memory management
                if (($index + 1) % 10 === 0) {
                    $this->manageMemory();
                }
            }

            // Restore database settings
            $this->restoreDatabase($table);

        } catch (\Exception $e) {
            Log::error('Batch insert failed', [
                'table' => $table,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }

        // Record performance metrics
        $this->recordPerformanceMetrics($startTime, $results);

        return $results;
    }

    /**
     * Insert records with upsert (insert or update)
     *
     * @param string $table
     * @param array $data
     * @param array $uniqueKeys
     * @param array $updateColumns
     * @return array
     */
    public function batchUpsert(string $table, array $data, array $uniqueKeys, array $updateColumns = []): array
    {
        $startTime = microtime(true);
        $batchSize = $this->calculateOptimalBatchSize($data);
        
        Log::info('Starting batch upsert', [
            'table' => $table,
            'total_records' => count($data),
            'unique_keys' => $uniqueKeys
        ]);

        $results = [
            'processed' => 0,
            'inserted' => 0,
            'updated' => 0,
            'errors' => []
        ];

        try {
            $chunks = array_chunk($data, $batchSize);
            
            foreach ($chunks as $chunk) {
                $chunkResult = $this->upsertBatch($table, $chunk, $uniqueKeys, $updateColumns);
                
                $results['processed'] += count($chunk);
                $results['inserted'] += $chunkResult['inserted'];
                $results['updated'] += $chunkResult['updated'];
                
                if (!empty($chunkResult['errors'])) {
                    $results['errors'] = array_merge($results['errors'], $chunkResult['errors']);
                }
            }
            
        } catch (\Exception $e) {
            Log::error('Batch upsert failed', [
                'table' => $table,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }

        $this->recordPerformanceMetrics($startTime, $results);
        return $results;
    }

    /**
     * Insert a single batch
     *
     * @param string $table
     * @param array $batch
     * @param int $batchNumber
     * @return array
     */
    private function insertBatch(string $table, array $batch, int $batchNumber): array
    {
        $result = [
            'inserted' => 0,
            'failed' => 0,
            'errors' => []
        ];

        try {
            // Add timestamps if not present
            $batch = $this->addTimestamps($batch);

            // Use raw insert for better performance
            $inserted = DB::table($table)->insert($batch);
            
            if ($inserted) {
                $result['inserted'] = count($batch);
            } else {
                $result['failed'] = count($batch);
                $result['errors'][] = "Batch {$batchNumber} failed to insert";
            }

            Log::debug("Batch {$batchNumber} inserted", [
                'records' => count($batch),
                'success' => $inserted
            ]);

        } catch (\Exception $e) {
            $result['failed'] = count($batch);
            $result['errors'][] = "Batch {$batchNumber}: " . $e->getMessage();
            
            Log::error("Batch {$batchNumber} insert failed", [
                'error' => $e->getMessage(),
                'records' => count($batch)
            ]);

            // If transaction is enabled and batch fails, attempt individual inserts
            if ($this->useTransactions) {
                $individualResult = $this->insertIndividually($table, $batch);
                $result['inserted'] = $individualResult['inserted'];
                $result['failed'] = $individualResult['failed'];
            }
        }

        return $result;
    }

    /**
     * Upsert a batch of records
     *
     * @param string $table
     * @param array $batch
     * @param array $uniqueKeys
     * @param array $updateColumns
     * @return array
     */
    private function upsertBatch(string $table, array $batch, array $uniqueKeys, array $updateColumns): array
    {
        $result = [
            'inserted' => 0,
            'updated' => 0,
            'errors' => []
        ];

        try {
            $batch = $this->addTimestamps($batch);

            // Laravel's upsert method
            $affected = DB::table($table)->upsert(
                $batch,
                $uniqueKeys,
                $updateColumns ?: array_keys($batch[0])
            );

            // Note: upsert returns total affected rows (inserts + updates)
            // We can't differentiate between inserts and updates without additional queries
            $result['inserted'] = $affected;

        } catch (\Exception $e) {
            $result['errors'][] = $e->getMessage();
            Log::error('Upsert batch failed', [
                'error' => $e->getMessage(),
                'batch_size' => count($batch)
            ]);
        }

        return $result;
    }

    /**
     * Insert records individually (fallback for failed batches)
     *
     * @param string $table
     * @param array $records
     * @return array
     */
    private function insertIndividually(string $table, array $records): array
    {
        $result = [
            'inserted' => 0,
            'failed' => 0
        ];

        Log::info('Falling back to individual inserts', [
            'table' => $table,
            'records' => count($records)
        ]);

        foreach ($records as $record) {
            try {
                DB::table($table)->insert($record);
                $result['inserted']++;
            } catch (\Exception $e) {
                $result['failed']++;
                Log::debug('Individual insert failed', [
                    'error' => $e->getMessage()
                ]);
            }
        }

        return $result;
    }

    /**
     * Calculate optimal batch size based on data and system resources
     *
     * @param array $data
     * @param array $options
     * @return int
     */
    private function calculateOptimalBatchSize(array $data, array $options = []): int
    {
        // Use provided batch size if available
        if (isset($options['batch_size']) && $options['batch_size'] > 0) {
            return min($options['batch_size'], $this->maxBatchSize);
        }

        // Calculate based on data size
        $sampleRecord = !empty($data) ? $data[0] : [];
        $recordSize = strlen(json_encode($sampleRecord));
        
        // Estimate memory usage per record (rough approximation)
        $memoryPerRecord = $recordSize * 2; // Account for overhead
        
        // Get available memory
        $memoryLimit = $this->getMemoryLimit();
        $currentMemory = memory_get_usage(true);
        $availableMemory = $memoryLimit - $currentMemory;
        
        // Calculate batch size based on available memory (use 50% of available)
        $memoryBasedBatchSize = (int) (($availableMemory * 0.5) / $memoryPerRecord);
        
        // Apply constraints
        $optimalBatchSize = max(
            10, // Minimum batch size
            min(
                $this->defaultBatchSize,
                $memoryBasedBatchSize,
                $this->maxBatchSize
            )
        );

        Log::debug('Calculated optimal batch size', [
            'record_size' => $recordSize,
            'available_memory' => $availableMemory,
            'calculated_size' => $memoryBasedBatchSize,
            'optimal_size' => $optimalBatchSize
        ]);

        return $optimalBatchSize;
    }

    /**
     * Prepare database for bulk insert
     *
     * @param string $table
     * @return void
     */
    private function prepareDatabase(string $table): void
    {
        // Disable foreign key checks for faster inserts (MySQL)
        if (DB::getDriverName() === 'mysql') {
            DB::statement('SET FOREIGN_KEY_CHECKS=0');
            
            // Optionally disable indexes
            if ($this->disableIndexes) {
                DB::statement("ALTER TABLE {$table} DISABLE KEYS");
            }
            
            // Increase bulk insert buffer
            DB::statement('SET SESSION bulk_insert_buffer_size = 256217728'); // 256MB
        }

        Log::debug('Database prepared for bulk insert', [
            'table' => $table,
            'disable_indexes' => $this->disableIndexes
        ]);
    }

    /**
     * Restore database settings after bulk insert
     *
     * @param string $table
     * @return void
     */
    private function restoreDatabase(string $table): void
    {
        if (DB::getDriverName() === 'mysql') {
            // Re-enable foreign key checks
            DB::statement('SET FOREIGN_KEY_CHECKS=1');
            
            // Re-enable indexes if they were disabled
            if ($this->disableIndexes) {
                DB::statement("ALTER TABLE {$table} ENABLE KEYS");
            }
        }

        Log::debug('Database settings restored', ['table' => $table]);
    }

    /**
     * Add timestamps to batch data
     *
     * @param array $batch
     * @return array
     */
    private function addTimestamps(array $batch): array
    {
        $timestamp = now();
        
        return array_map(function ($record) use ($timestamp) {
            if (!isset($record['created_at'])) {
                $record['created_at'] = $timestamp;
            }
            if (!isset($record['updated_at'])) {
                $record['updated_at'] = $timestamp;
            }
            return $record;
        }, $batch);
    }

    /**
     * Manage memory during batch processing
     *
     * @return void
     */
    private function manageMemory(): void
    {
        $currentMemory = memory_get_usage(true) / 1024 / 1024; // MB
        $peakMemory = memory_get_peak_usage(true) / 1024 / 1024; // MB
        
        Log::debug('Memory usage check', [
            'current_mb' => $currentMemory,
            'peak_mb' => $peakMemory
        ]);

        // Force garbage collection if memory usage is high
        if ($currentMemory > 100) { // Over 100MB
            gc_collect_cycles();
            Log::debug('Garbage collection triggered');
        }
    }

    /**
     * Get PHP memory limit in bytes
     *
     * @return int
     */
    private function getMemoryLimit(): int
    {
        $limit = ini_get('memory_limit');
        
        if ($limit === '-1') {
            return PHP_INT_MAX; // No limit
        }

        $unit = strtoupper(substr($limit, -1));
        $value = (int) substr($limit, 0, -1);

        switch ($unit) {
            case 'G':
                return $value * 1024 * 1024 * 1024;
            case 'M':
                return $value * 1024 * 1024;
            case 'K':
                return $value * 1024;
            default:
                return (int) $limit;
        }
    }

    /**
     * Record performance metrics
     *
     * @param float $startTime
     * @param array $results
     * @return void
     */
    private function recordPerformanceMetrics(float $startTime, array $results): void
    {
        $duration = microtime(true) - $startTime;
        $recordsPerSecond = $results['inserted'] > 0 ? $results['inserted'] / $duration : 0;

        $metrics = [
            'duration_seconds' => $duration,
            'records_inserted' => $results['inserted'],
            'records_failed' => $results['failed'] ?? 0,
            'records_per_second' => $recordsPerSecond,
            'memory_peak_mb' => memory_get_peak_usage(true) / 1024 / 1024,
            'timestamp' => now()->toISOString()
        ];

        $this->performanceMetrics[] = $metrics;

        Log::info('Batch insert performance', $metrics);
    }

    /**
     * Get performance metrics
     *
     * @return array
     */
    public function getPerformanceMetrics(): array
    {
        return $this->performanceMetrics;
    }

    /**
     * Set whether to use transactions
     *
     * @param bool $use
     * @return self
     */
    public function setUseTransactions(bool $use): self
    {
        $this->useTransactions = $use;
        return $this;
    }

    /**
     * Set whether to disable indexes during insert
     *
     * @param bool $disable
     * @return self
     */
    public function setDisableIndexes(bool $disable): self
    {
        $this->disableIndexes = $disable;
        return $this;
    }

    /**
     * Set default batch size
     *
     * @param int $size
     * @return self
     */
    public function setDefaultBatchSize(int $size): self
    {
        $this->defaultBatchSize = $size;
        return $this;
    }

    /**
     * Set maximum batch size
     *
     * @param int $size
     * @return self
     */
    public function setMaxBatchSize(int $size): self
    {
        $this->maxBatchSize = $size;
        return $this;
    }
}