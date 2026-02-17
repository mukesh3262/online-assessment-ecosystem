<?php

require_once 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Http\Request;

echo "=== Testing Middleware ===\n\n";

// Simulate a request
$request = Request::create('/contact-us', 'GET');

// Create middleware instance
$middleware = new HandleInertiaRequests();

// Test the share method
$sharedData = $middleware->share($request);

echo "Shared data keys: " . implode(', ', array_keys($sharedData)) . "\n\n";

if (isset($sharedData['siteSettings'])) {
    echo "Site Settings in middleware:\n";
    foreach ($sharedData['siteSettings'] as $key => $value) {
        echo "   {$key}: {$value}\n";
    }
} else {
    echo "siteSettings not found in shared data!\n";
}

echo "\n=== End Test ===\n";