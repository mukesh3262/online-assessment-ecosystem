<?php

/**
 * Fix storage permissions for Laravel
 * Run this with: php fix_storage_permissions.php
 */

echo "Fixing storage permissions for Laravel...\n\n";

$basePath = __DIR__;
$storagePath = $basePath . '/storage';
$bootstrapCachePath = $basePath . '/bootstrap/cache';

// Function to recursively set permissions
function setPermissions($path, $fileMode = 0644, $dirMode = 0755) {
    if (!file_exists($path)) {
        echo "Path does not exist: $path\n";
        return false;
    }
    
    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($path, RecursiveDirectoryIterator::SKIP_DOTS),
        RecursiveIteratorIterator::SELF_FIRST
    );
    
    foreach ($iterator as $item) {
        if ($item->isDir()) {
            @chmod($item->getPathname(), $dirMode);
        } else {
            @chmod($item->getPathname(), $fileMode);
        }
    }
    
    // Set permission for the parent directory itself
    @chmod($path, $dirMode);
    
    return true;
}

// Fix storage directory permissions
echo "Setting permissions for storage directory...\n";
if (setPermissions($storagePath, 0664, 0775)) {
    echo "✓ Storage permissions set\n";
} else {
    echo "✗ Failed to set storage permissions\n";
}

// Fix bootstrap/cache directory permissions
echo "Setting permissions for bootstrap/cache directory...\n";
if (setPermissions($bootstrapCachePath, 0664, 0775)) {
    echo "✓ Bootstrap cache permissions set\n";
} else {
    echo "✗ Failed to set bootstrap cache permissions\n";
}

// Create storage subdirectories if they don't exist
$storageDirs = [
    'app',
    'app/public',
    'framework',
    'framework/cache',
    'framework/cache/data',
    'framework/sessions',
    'framework/testing',
    'framework/views',
    'logs',
];

echo "\nEnsuring storage subdirectories exist...\n";
foreach ($storageDirs as $dir) {
    $dirPath = $storagePath . '/' . $dir;
    if (!is_dir($dirPath)) {
        if (@mkdir($dirPath, 0775, true)) {
            echo "✓ Created: $dir\n";
        } else {
            echo "✗ Failed to create: $dir\n";
        }
    } else {
        @chmod($dirPath, 0775);
        echo "✓ Exists: $dir\n";
    }
}

// Try to create a test log file
$testLogFile = $storagePath . '/logs/test-' . date('Y-m-d') . '.log';
if (@file_put_contents($testLogFile, "Test log entry at " . date('Y-m-d H:i:s') . "\n", FILE_APPEND)) {
    echo "\n✓ Successfully wrote test log file\n";
    @unlink($testLogFile);
} else {
    echo "\n✗ Failed to write test log file - manual intervention may be needed\n";
}

echo "\n===========================================\n";
echo "Permissions fix attempted!\n\n";
echo "If you're still having issues:\n";
echo "1. Run this command on the server:\n";
echo "   sudo chown -R www-data:www-data storage bootstrap/cache\n";
echo "   (Replace 'www-data' with your web server user)\n";
echo "2. Clear Laravel cache:\n";
echo "   php artisan cache:clear\n";
echo "   php artisan config:clear\n";
echo "   php artisan view:clear\n";
echo "3. Check web server user:\n";
echo "   ps aux | grep -E 'apache|nginx|php'\n";
echo "===========================================\n";