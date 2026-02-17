<?php

/**
 * Debug script to test user status change route
 * Run with: php debug_user_route.php
 */

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Route;

echo "=== USER ROUTE DEBUG ===\n";
echo "Generated at: " . now() . "\n\n";

// Check if the route exists
$routeName = 'admin.users.change-status';
echo "1. Checking route: {$routeName}\n";

try {
    $routeExists = Route::has($routeName);
    echo "   Route exists: " . ($routeExists ? "✅ Yes" : "❌ No") . "\n";
    
    if ($routeExists) {
        $routeUrl = route($routeName, ['user' => 'test-uuid']);
        echo "   Route URL pattern: {$routeUrl}\n";
    }
} catch (Exception $e) {
    echo "   Error checking route: " . $e->getMessage() . "\n";
}

echo "\n2. Checking User model route binding:\n";

// Get a sample user
$sampleUser = User::first();
if ($sampleUser) {
    echo "   Sample user ID: {$sampleUser->id}\n";
    echo "   Sample user UUID: {$sampleUser->uuid}\n";
    echo "   Route key name: " . (new User)->getRouteKeyName() . "\n";
    
    try {
        $routeUrl = route($routeName, ['user' => $sampleUser->uuid]);
        echo "   Generated URL: {$routeUrl}\n";
        
        // Try the old way (with id)
        $routeUrlWithId = route($routeName, ['user' => $sampleUser->id]);
        echo "   URL with ID (wrong): {$routeUrlWithId}\n";
        
    } catch (Exception $e) {
        echo "   Error generating URL: " . $e->getMessage() . "\n";
    }
} else {
    echo "   ❌ No users found in database\n";
}

echo "\n3. Checking route definition:\n";
$routes = Route::getRoutes();
foreach ($routes as $route) {
    if ($route->getName() === $routeName) {
        echo "   Route URI: " . $route->uri() . "\n";
        echo "   Route Methods: " . implode(', ', $route->methods()) . "\n";
        echo "   Route Action: " . $route->getActionName() . "\n";
        break;
    }
}

echo "\n4. Frontend debugging info:\n";
echo "   The Switch component should be passing value.id (which is the UUID)\n";
echo "   Check browser network tab to see the actual URL being requested\n";
echo "   Expected URL pattern: /admin/users/status/{uuid}\n";

echo "\n=== DEBUG COMPLETE ===\n";