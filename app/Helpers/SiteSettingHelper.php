<?php

declare(strict_types=1);

namespace App\Helpers;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;

class SiteSettingHelper
{
    /**
     * Get a site setting value by key
     */
    public static function get(string $key, $default = null)
    {
        // Cache settings for 30 minutes to avoid repeated DB queries
        $settings = Cache::remember('site_settings', 30 * 60, function () {
            return Setting::where('is_active', Setting::IS_ACTIVE)
                ->pluck('values', 'key')
                ->toArray();
        });

        if (isset($settings[$key]) && is_array($settings[$key])) {
            return $settings[$key]['value'] ?? $default;
        }

        return $default;
    }

    /**
     * Get all site settings as an array
     */
    public static function getAll(): array
    {
        $settings = Cache::remember('site_settings', 30 * 60, function () {
            return Setting::where('is_active', Setting::IS_ACTIVE)
                ->pluck('values', 'key')
                ->toArray();
        });

        $result = [];
        foreach ($settings as $key => $values) {
            $result[$key] = is_array($values) ? ($values['value'] ?? null) : $values;
        }

        return $result;
    }

    /**
     * Clear settings cache
     */
    public static function clearCache(): void
    {
        Cache::forget('site_settings');
    }

    /**
     * Get site title
     */
    public static function getSiteTitle(): string
    {
        return self::get('site_title', 'XamNow');
    }

    /**
     * Get site description
     */
    public static function getSiteDescription(): string
    {
        return self::get('site_description', 'Dedicated to student success, offering access to over 5K+ assessments and practice tests.');
    }

    /**
     * Get site logo URL
     */
    public static function getSiteLogo(): string
    {
        $logo = self::get('site_logo', 'images/logo.svg');
        
        // If it's a storage path, use Storage::url() with public disk
        if (str_starts_with($logo, 'site-settings/')) {
            return \Illuminate\Support\Facades\Storage::disk('public')->url($logo);
        }
        
        return asset($logo);
    }

    /**
     * Get footer logo URL
     */
    public static function getFooterLogo(): string
    {
        $logo = self::get('footer_logo', 'images/footerlogo.svg');
        
        // If it's a storage path, use Storage::url() with public disk
        if (str_starts_with($logo, 'site-settings/')) {
            return \Illuminate\Support\Facades\Storage::disk('public')->url($logo);
        }
        
        return asset($logo);
    }

    /**
     * Get favicon URL
     */
    public static function getFavicon(): string
    {
        $favicon = self::get('favicon', 'favicon.ico');
        
        // If it's a storage path, use Storage::url() with public disk
        if (str_starts_with($favicon, 'site-settings/')) {
            return \Illuminate\Support\Facades\Storage::disk('public')->url($favicon);
        }
        
        return asset($favicon);
    }

    /**
     * Get contact email
     */
    public static function getContactEmail(): string
    {
        return self::get('contact_email', 'contact@xamnow.com');
    }

    /**
     * Get support email
     */
    public static function getSupportEmail(): string
    {
        return self::get('support_email', 'support@xamnow.com');
    }

    /**
     * Get company name
     */
    public static function getCompanyName(): string
    {
        return self::get('company_name', 'XamNow');
    }

    /**
     * Get copyright text
     */
    public static function getCopyrightText(): string
    {
        return self::get('copyright_text', 'All rights reserved.');
    }

    /**
     * Get from email name for notifications
     */
    public static function getFromName(): string
    {
        return self::get('from_name', 'XamNow');
    }

    /**
     * Get from email address for notifications
     */
    public static function getFromEmail(): string
    {
        return self::get('from_email', 'noreply@xamnow.com');
    }
}