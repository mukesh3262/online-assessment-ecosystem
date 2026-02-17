<?php

declare(strict_types=1);

namespace App\Services\Database;

use Closure;
use Exception;
use Illuminate\Database\ConnectionInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Enhanced Transaction Manager with Savepoint Support
 * 
 * Provides robust transaction handling with:
 * - Nested transactions via savepoints
 * - Automatic deadlock detection and retry
 * - Partial rollback capabilities
 * - Transaction state tracking
 * - Comprehensive logging
 */
class TransactionManager
{
    private ConnectionInterface $connection;
    private array $savepointStack = [];
    private int $transactionLevel = 0;
    private array $transactionMetrics = [];
    private bool $isInTransaction = false;
    
    // Configuration
    private int $maxRetries = 3;
    private int $retryDelayMs = 100;
    private array $retryableErrors = [
        1213, // Deadlock found
        1205, // Lock wait timeout
        2006, // MySQL server has gone away
        2013, // Lost connection to MySQL server
    ];

    public function __construct(?ConnectionInterface $connection = null)
    {
        $this->connection = $connection ?? DB::connection();
    }

    /**
     * Execute a callback within a transaction with automatic retry on deadlock
     *
     * @param Closure $callback
     * @param int $attempts Number of retry attempts for deadlock
     * @return mixed
     * @throws Throwable
     */
    public function transaction(Closure $callback, int $attempts = null)
    {
        $attempts = $attempts ?? $this->maxRetries;
        $attempt = 0;
        
        while ($attempt < $attempts) {
            $attempt++;
            
            try {
                Log::debug('Starting transaction attempt', [
                    'attempt' => $attempt,
                    'max_attempts' => $attempts,
                    'transaction_level' => $this->transactionLevel
                ]);
                
                return $this->executeTransaction($callback);
                
            } catch (Throwable $e) {
                if ($this->shouldRetryTransaction($e) && $attempt < $attempts) {
                    Log::warning('Transaction failed with retryable error, retrying...', [
                        'attempt' => $attempt,
                        'error' => $e->getMessage(),
                        'error_code' => $e->getCode()
                    ]);
                    
                    // Exponential backoff
                    $delay = $this->retryDelayMs * pow(2, $attempt - 1);
                    usleep($delay * 1000);
                    
                    continue;
                }
                
                Log::error('Transaction failed permanently', [
                    'attempt' => $attempt,
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString()
                ]);
                
                throw $e;
            }
        }
        
        throw new Exception('Transaction failed after maximum retry attempts');
    }

    /**
     * Execute the actual transaction with savepoint support
     *
     * @param Closure $callback
     * @return mixed
     * @throws Throwable
     */
    private function executeTransaction(Closure $callback)
    {
        $startTime = microtime(true);
        $savepointName = null;
        
        try {
            if ($this->transactionLevel === 0) {
                // Start new transaction
                $this->connection->beginTransaction();
                $this->isInTransaction = true;
                Log::debug('Started new database transaction');
            } else {
                // Create savepoint for nested transaction
                $savepointName = $this->createSavepoint();
                Log::debug('Created savepoint', ['savepoint' => $savepointName]);
            }
            
            $this->transactionLevel++;
            
            // Execute the callback
            $result = $callback($this);
            
            if ($this->transactionLevel === 1) {
                // Commit main transaction
                $this->connection->commit();
                $this->isInTransaction = false;
                Log::debug('Committed database transaction');
            } else {
                // Just decrement level for nested transaction
                Log::debug('Nested transaction completed', ['savepoint' => $savepointName]);
            }
            
            $this->transactionLevel--;
            
            // Record metrics
            $this->recordTransactionMetrics($startTime, true);
            
            return $result;
            
        } catch (Throwable $e) {
            $this->handleTransactionError($e, $savepointName);
            throw $e;
        }
    }

    /**
     * Create a savepoint for nested transactions
     *
     * @return string Savepoint name
     */
    public function createSavepoint(): string
    {
        $savepointName = 'sp_' . uniqid() . '_' . $this->transactionLevel;
        
        $this->connection->statement("SAVEPOINT {$savepointName}");
        $this->savepointStack[] = $savepointName;
        
        Log::debug('Created savepoint', [
            'name' => $savepointName,
            'level' => $this->transactionLevel,
            'stack_size' => count($this->savepointStack)
        ]);
        
        return $savepointName;
    }

    /**
     * Rollback to a specific savepoint
     *
     * @param string $savepointName
     * @return void
     */
    public function rollbackToSavepoint(string $savepointName): void
    {
        if (!in_array($savepointName, $this->savepointStack)) {
            throw new Exception("Savepoint {$savepointName} does not exist");
        }
        
        $this->connection->statement("ROLLBACK TO SAVEPOINT {$savepointName}");
        
        // Remove savepoints after the rollback point
        $index = array_search($savepointName, $this->savepointStack);
        $this->savepointStack = array_slice($this->savepointStack, 0, $index);
        
        Log::info('Rolled back to savepoint', [
            'savepoint' => $savepointName,
            'remaining_savepoints' => count($this->savepointStack)
        ]);
    }

    /**
     * Release a savepoint
     *
     * @param string $savepointName
     * @return void
     */
    public function releaseSavepoint(string $savepointName): void
    {
        if (!in_array($savepointName, $this->savepointStack)) {
            return; // Savepoint already released or doesn't exist
        }
        
        $this->connection->statement("RELEASE SAVEPOINT {$savepointName}");
        
        $index = array_search($savepointName, $this->savepointStack);
        unset($this->savepointStack[$index]);
        $this->savepointStack = array_values($this->savepointStack);
        
        Log::debug('Released savepoint', [
            'savepoint' => $savepointName,
            'remaining_savepoints' => count($this->savepointStack)
        ]);
    }

    /**
     * Handle transaction error with proper rollback
     *
     * @param Throwable $e
     * @param string|null $savepointName
     * @return void
     */
    private function handleTransactionError(Throwable $e, ?string $savepointName): void
    {
        Log::error('Transaction error occurred', [
            'error' => $e->getMessage(),
            'level' => $this->transactionLevel,
            'savepoint' => $savepointName
        ]);
        
        if ($this->transactionLevel === 1) {
            // Rollback main transaction
            $this->connection->rollBack();
            $this->isInTransaction = false;
            Log::debug('Rolled back main transaction');
        } elseif ($savepointName) {
            // Rollback to savepoint
            try {
                $this->rollbackToSavepoint($savepointName);
            } catch (Exception $rollbackException) {
                Log::error('Failed to rollback to savepoint', [
                    'savepoint' => $savepointName,
                    'error' => $rollbackException->getMessage()
                ]);
            }
        }
        
        $this->transactionLevel = max(0, $this->transactionLevel - 1);
        
        // Record failed transaction metrics
        $this->recordTransactionMetrics(0, false);
    }

    /**
     * Check if transaction should be retried based on error
     *
     * @param Throwable $e
     * @return bool
     */
    private function shouldRetryTransaction(Throwable $e): bool
    {
        // Check for database-specific errors
        if (method_exists($e, 'getCode')) {
            $errorCode = $e->getCode();
            
            // MySQL/MariaDB deadlock and lock timeout errors
            if (in_array($errorCode, $this->retryableErrors)) {
                return true;
            }
        }
        
        // Check error message for deadlock patterns
        $message = strtolower($e->getMessage());
        $deadlockPatterns = [
            'deadlock',
            'lock wait timeout',
            'connection lost',
            'server has gone away',
            'connection reset',
        ];
        
        foreach ($deadlockPatterns as $pattern) {
            if (strpos($message, $pattern) !== false) {
                return true;
            }
        }
        
        return false;
    }

    /**
     * Execute a partial transaction that can fail without affecting the main transaction
     *
     * @param Closure $callback
     * @param bool $throwOnError Whether to throw exception on error
     * @return mixed|null Returns null on error if $throwOnError is false
     */
    public function partial(Closure $callback, bool $throwOnError = false)
    {
        if (!$this->isInTransaction) {
            throw new Exception('Partial transactions can only be used within a main transaction');
        }
        
        $savepointName = $this->createSavepoint();
        
        try {
            $result = $callback($this);
            $this->releaseSavepoint($savepointName);
            return $result;
            
        } catch (Throwable $e) {
            Log::warning('Partial transaction failed, rolling back to savepoint', [
                'savepoint' => $savepointName,
                'error' => $e->getMessage()
            ]);
            
            $this->rollbackToSavepoint($savepointName);
            
            if ($throwOnError) {
                throw $e;
            }
            
            return null;
        }
    }

    /**
     * Record transaction metrics for monitoring
     *
     * @param float $startTime
     * @param bool $success
     * @return void
     */
    private function recordTransactionMetrics(float $startTime, bool $success): void
    {
        $duration = $startTime > 0 ? (microtime(true) - $startTime) * 1000 : 0;
        
        $this->transactionMetrics[] = [
            'timestamp' => now()->toISOString(),
            'duration_ms' => $duration,
            'success' => $success,
            'level' => $this->transactionLevel,
            'savepoints' => count($this->savepointStack)
        ];
        
        // Log slow transactions
        if ($duration > 1000) { // Over 1 second
            Log::warning('Slow transaction detected', [
                'duration_ms' => $duration,
                'success' => $success
            ]);
        }
    }

    /**
     * Get transaction metrics
     *
     * @return array
     */
    public function getMetrics(): array
    {
        return $this->transactionMetrics;
    }

    /**
     * Check if currently in transaction
     *
     * @return bool
     */
    public function inTransaction(): bool
    {
        return $this->isInTransaction;
    }

    /**
     * Get current transaction level (depth)
     *
     * @return int
     */
    public function getTransactionLevel(): int
    {
        return $this->transactionLevel;
    }

    /**
     * Set maximum retry attempts
     *
     * @param int $attempts
     * @return self
     */
    public function setMaxRetries(int $attempts): self
    {
        $this->maxRetries = $attempts;
        return $this;
    }

    /**
     * Set retry delay in milliseconds
     *
     * @param int $delayMs
     * @return self
     */
    public function setRetryDelay(int $delayMs): self
    {
        $this->retryDelayMs = $delayMs;
        return $this;
    }
}