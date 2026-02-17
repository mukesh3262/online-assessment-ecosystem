<?php

require_once 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Admin;
use App\Models\Role;
use App\Models\Permission;

echo "=== DEBUGGING PERMISSION ISSUE ===\n\n";

// 1. Check if permissions exist
echo "1. Checking if Site Settings permissions exist in database:\n";
$sitePermissions = Permission::where('name', 'like', '%site setting%')->get();
foreach ($sitePermissions as $perm) {
    echo "   ✓ {$perm->name} (module: {$perm->module_name})\n";
}
if ($sitePermissions->isEmpty()) {
    echo "   ❌ No Site Settings permissions found!\n";
}

// 2. Check Super Admin role
echo "\n2. Checking Super Admin role:\n";
$superAdminRole = Role::where('name', 'Super Admin')->first();
if ($superAdminRole) {
    echo "   ✓ Super Admin role exists (ID: {$superAdminRole->id})\n";
    
    // Check ALL permissions for this role
    $allRolePermissions = $superAdminRole->permissions()->pluck('name')->toArray();
    echo "   Total permissions: " . count($allRolePermissions) . "\n";
    
    // Check specifically for site settings
    $hasSiteSettings = in_array('site setting list', $allRolePermissions);
    if ($hasSiteSettings) {
        echo "   ✓ Has 'site setting list' permission\n";
    } else {
        echo "   ❌ Does NOT have 'site setting list' permission\n";
    }
} else {
    echo "   ❌ Super Admin role not found!\n";
}

// 3. Check admin@example.com user
echo "\n3. Checking admin@example.com user:\n";
$admin = Admin::where('email', 'admin@example.com')->first();
if ($admin) {
    echo "   ✓ Admin user found: {$admin->name}\n";
    
    // Check roles
    $adminRoles = $admin->roles()->pluck('name')->toArray();
    echo "   Roles assigned: " . implode(', ', $adminRoles) . "\n";
    
    // Check permissions through roles
    $adminPermissions = $admin->getPermissionsViaRoles()->pluck('name')->toArray();
    echo "   Total permissions via roles: " . count($adminPermissions) . "\n";
    
    // Check for site settings permission
    if (in_array('site setting list', $adminPermissions)) {
        echo "   ✓ Has 'site setting list' permission via roles\n";
    } else {
        echo "   ❌ Does NOT have 'site setting list' permission\n";
    }
    
    // Test the actual can() method
    if ($admin->can('site setting list')) {
        echo "   ✓ can('site setting list') returns TRUE\n";
    } else {
        echo "   ❌ can('site setting list') returns FALSE\n";
    }
} else {
    echo "   ❌ Admin user not found!\n";
}

// 4. Check what permissions are defined in Helper
echo "\n4. Checking Helper::getPermissions() for Super Admin:\n";
$helperPermissions = \App\Helpers\Helper::getPermissions('Super Admin');
$siteSettingInHelper = $helperPermissions->filter(function($p) {
    return str_contains($p['name'], 'site setting');
});
if ($siteSettingInHelper->isNotEmpty()) {
    echo "   ✓ Site Settings permissions defined in Helper:\n";
    foreach ($siteSettingInHelper as $perm) {
        echo "     - {$perm['name']} (module: {$perm['module_name']})\n";
    }
} else {
    echo "   ❌ Site Settings permissions NOT defined in Helper!\n";
}

// 5. Check frontend permission format
echo "\n5. What the frontend expects:\n";
echo "   The frontend checks: auth.permissions.includes('site setting list')\n";
echo "   The frontend receives permissions from HandleInertiaRequests middleware\n";

// 6. Check if this is a guard issue
echo "\n6. Checking guard configuration:\n";
$adminGuard = config('auth.guards.admin');
if ($adminGuard) {
    echo "   ✓ Admin guard is configured\n";
    echo "   Provider: " . ($adminGuard['provider'] ?? 'not set') . "\n";
} else {
    echo "   ❌ Admin guard not configured!\n";
}

echo "\n=== END OF DEBUG ===\n";