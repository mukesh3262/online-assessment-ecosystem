<?php

/**
 * Script to fix site settings visibility in production
 * Run this with: php fix_site_settings_production.php
 */

require __DIR__.'/vendor/autoload.php';
$app = require_once __DIR__.'/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use App\Models\Setting;

echo "Starting site settings fix for production...\n\n";

// Step 1: Create site settings permissions
echo "Step 1: Creating site settings permissions...\n";
$permissions = [
    'site setting list',
    'site setting add', 
    'site setting edit',
    'site setting delete'
];

foreach($permissions as $permission) {
    $perm = Permission::firstOrCreate([
        'name' => $permission,
        'guard_name' => 'admin'
    ]);
    echo "  - Created/verified permission: {$permission}\n";
}

// Step 2: Assign permissions to super admin role
echo "\nStep 2: Assigning permissions to super admin role...\n";
$superAdmin = Role::where('name', 'super admin')
    ->where('guard_name', 'admin')
    ->first();

if ($superAdmin) {
    $superAdmin->givePermissionTo($permissions);
    echo "  - Permissions assigned to super admin role\n";
} else {
    echo "  - ERROR: Super admin role not found!\n";
}

// Step 3: Seed site settings if they don't exist
echo "\nStep 3: Seeding site settings...\n";
$settings = [
    'site_title' => 'XamNow',
    'site_description' => 'Dedicated to student success, offering access to over 5K+ assessments and practice tests.',
    'site_keywords' => 'online assessment, exams, practice tests, student portal',
    'site_logo' => 'images/logo.svg',
    'favicon' => 'favicon.ico',
    'footer_logo' => 'images/footerlogo.svg',
    'copyright_text' => 'All rights reserved.',
    'company_name' => 'XamNow',
    'contact_email' => 'contact@xamnow.com',
    'support_email' => 'support@xamnow.com',
    'contact_phone' => '+91 98765 43210',
    'contact_address' => '123 Tech Street, Digital City, India 110001',
    'support_hours' => 'Monday – Saturday, 9:00 AM – 7:00 PM',
    'facebook_url' => '',
    'twitter_url' => '',
    'linkedin_url' => '',
    'instagram_url' => '',
    'from_name' => 'XamNow',
    'from_email' => 'noreply@xamnow.com',
];

$count = 0;
foreach ($settings as $key => $value) {
    Setting::updateOrCreate(
        ['key' => $key],
        [
            'values' => ['value' => $value],
            'is_active' => 1,
        ]
    );
    $count++;
}
echo "  - Seeded {$count} settings\n";

// Step 4: Clear caches
echo "\nStep 4: Clearing caches...\n";
Artisan::call('cache:clear');
echo "  - Application cache cleared\n";
Artisan::call('config:clear');
echo "  - Configuration cache cleared\n";
Artisan::call('permission:cache-reset');
echo "  - Permission cache reset\n";

// Step 5: Verify the route exists
echo "\nStep 5: Verifying routes...\n";
$routes = Route::getRoutes();
$siteSettingsRoutes = [];
foreach ($routes as $route) {
    if (strpos($route->getName() ?? '', 'site-settings') !== false) {
        $siteSettingsRoutes[] = $route->getName();
    }
}

if (count($siteSettingsRoutes) > 0) {
    echo "  - Found site settings routes:\n";
    foreach ($siteSettingsRoutes as $routeName) {
        echo "    • {$routeName}\n";
    }
} else {
    echo "  - WARNING: No site settings routes found!\n";
}

echo "\n===========================================\n";
echo "Fix completed!\n\n";
echo "Next steps:\n";
echo "1. Make sure you have run: npm run build\n";
echo "2. Deploy the built assets to production\n";
echo "3. Clear browser cache and try logging in again\n";
echo "4. The Site Settings should now appear in the admin menu\n";
echo "\nIf Site Settings still doesn't appear in the menu:\n";
echo "- Check resources/js/Components/Admin/Sidebar.jsx or similar file\n";
echo "- Make sure it includes a link to route('admin.site-settings.index')\n";
echo "===========================================\n";