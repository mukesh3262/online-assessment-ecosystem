<?php

require_once 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

echo "=== Testing Frontend Data Delivery ===\n\n";

// Clear SiteSettingHelper cache specifically
echo "1. Clearing site settings cache...\n";
Cache::forget('site_settings');
echo "   Cache cleared!\n\n";

// Test different route types
$routes = [
    '/contact-us' => 'Frontend route',
    '/admin/dashboard' => 'Admin route',
    '/' => 'Home route'
];

foreach ($routes as $route => $description) {
    echo "2. Testing {$description} ({$route}):\n";
    
    $request = Request::create($route, 'GET');
    $middleware = new HandleInertiaRequests();
    $sharedData = $middleware->share($request);
    
    if (isset($sharedData['siteSettings'])) {
        echo "   ✓ siteSettings exists\n";
        echo "   site_title: " . $sharedData['siteSettings']['site_title'] . "\n";
        echo "   contact_email: " . $sharedData['siteSettings']['contact_email'] . "\n";
        echo "   contact_phone: " . $sharedData['siteSettings']['contact_phone'] . "\n\n";
    } else {
        echo "   ❌ siteSettings NOT found!\n\n";
    }
}

echo "=== End Test ===\n";