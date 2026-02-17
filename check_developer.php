<?php

require_once 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Admin;
use App\Models\Role;

echo "=== Checking Developer Role and User ===\n\n";

// Check Developer role
$developerRole = Role::where('name', 'Developer')->first();
if ($developerRole) {
    echo "✓ Developer role exists\n";
    $siteSettingPerms = $developerRole->permissions()
        ->where('name', 'like', '%site setting%')
        ->pluck('name')
        ->toArray();
    
    if (!empty($siteSettingPerms)) {
        echo "✓ Developer role has Site Settings permissions:\n";
        foreach ($siteSettingPerms as $perm) {
            echo "  - $perm\n";
        }
    } else {
        echo "❌ Developer role does NOT have Site Settings permissions\n";
    }
} else {
    echo "❌ Developer role not found\n";
}

// Check Developer user
$developer = Admin::where('email', 'developer@example.com')->first();
if ($developer) {
    echo "\n✓ Developer user found: {$developer->name}\n";
    
    if ($developer->can('site setting list')) {
        echo "✓ Developer can('site setting list') returns TRUE\n";
    } else {
        echo "❌ Developer can('site setting list') returns FALSE\n";
    }
} else {
    echo "\n❌ Developer user not found\n";
}

// Check Helper permissions for Developer
echo "\nChecking Helper::getPermissions() for Developer:\n";
$helperPermissions = \App\Helpers\Helper::getPermissions('Developer');
$siteSettingInHelper = $helperPermissions->filter(function($p) {
    return str_contains($p['name'], 'site setting');
});

if ($siteSettingInHelper->isNotEmpty()) {
    echo "✓ Site Settings permissions defined in Helper for Developer:\n";
    foreach ($siteSettingInHelper as $perm) {
        echo "  - {$perm['name']}\n";
    }
} else {
    echo "❌ Site Settings permissions NOT defined in Helper for Developer!\n";
}