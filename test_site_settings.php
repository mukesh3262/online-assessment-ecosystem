<?php

require_once 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Helpers\SiteSettingHelper;
use App\Models\Setting;

echo "=== Testing Site Settings ===\n\n";

// Test SiteSettingHelper::get method
echo "1. Testing SiteSettingHelper::get():\n";
echo "   Site Title: " . SiteSettingHelper::get('site_title', 'DEFAULT') . "\n";
echo "   Contact Email: " . SiteSettingHelper::get('contact_email', 'DEFAULT') . "\n";
echo "   Contact Phone: " . SiteSettingHelper::get('contact_phone', 'DEFAULT') . "\n";
echo "   Support Hours: " . SiteSettingHelper::get('support_hours', 'DEFAULT') . "\n";

// Test direct database access
echo "\n2. Direct database check:\n";
$settings = Setting::where('is_active', Setting::IS_ACTIVE)->get();
echo "   Total active settings: " . $settings->count() . "\n";

foreach (['site_title', 'contact_email', 'contact_phone', 'support_hours'] as $key) {
    $setting = $settings->where('key', $key)->first();
    if ($setting) {
        echo "   {$key}: " . ($setting->values['value'] ?? 'NULL') . "\n";
    } else {
        echo "   {$key}: NOT FOUND\n";
    }
}

// Test cache
echo "\n3. Cache check:\n";
$cacheKey = 'site_settings';
if (Cache::has($cacheKey)) {
    echo "   Cache exists for key: {$cacheKey}\n";
    $cachedSettings = Cache::get($cacheKey);
    echo "   Cached settings count: " . count($cachedSettings) . "\n";
    if (isset($cachedSettings['site_title'])) {
        echo "   Cached site_title: " . $cachedSettings['site_title']['value'] . "\n";
    }
} else {
    echo "   No cache found for key: {$cacheKey}\n";
}

echo "\n=== End Test ===\n";