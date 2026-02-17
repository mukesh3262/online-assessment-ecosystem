<?php

require_once 'vendor/autoload.php';

$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Role;
use App\Models\Admin;

echo "=== Checking Super Admin Permissions ===\n\n";

// Check if Super Admin role exists and has permissions
$superAdminRole = Role::where('name', 'Super Admin')->first();
if ($superAdminRole) {
    echo "✓ Super Admin role found\n";
    
    $siteSettingPermissions = $superAdminRole->permissions()
        ->where('name', 'like', '%site setting%')
        ->pluck('name')
        ->toArray();
    
    echo "Site Settings permissions for Super Admin role:\n";
    foreach ($siteSettingPermissions as $perm) {
        echo "  - $perm\n";
    }
    
    if (empty($siteSettingPermissions)) {
        echo "  ❌ No Site Settings permissions found!\n";
    }
} else {
    echo "❌ Super Admin role not found!\n";
}

// Check if admin@example.com has the role
echo "\n=== Checking admin@example.com user ===\n";
$admin = Admin::where('email', 'admin@example.com')->first();
if ($admin) {
    echo "✓ Admin user found: {$admin->name}\n";
    
    $roles = $admin->roles()->pluck('name')->toArray();
    echo "Assigned roles:\n";
    foreach ($roles as $role) {
        echo "  - $role\n";
    }
    
    if (empty($roles)) {
        echo "  ❌ No roles assigned!\n";
    }
    
    // Check specific permission
    if ($admin->can('site setting list')) {
        echo "✓ User CAN access 'site setting list'\n";
    } else {
        echo "❌ User CANNOT access 'site setting list'\n";
    }
    
} else {
    echo "❌ Admin user admin@example.com not found!\n";
}

echo "\n=== All available permissions ===\n";
$allPermissions = \App\Models\Permission::orderBy('module_name')->get(['name', 'module_name']);
$currentModule = '';
foreach ($allPermissions as $permission) {
    if ($currentModule !== $permission->module_name) {
        $currentModule = $permission->module_name;
        echo "\n$currentModule:\n";
    }
    echo "  - {$permission->name}\n";
}