<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Helpers\SiteSettingHelper;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // Check if this is an admin route by looking at the URL or guard
        $isAdminRoute = $request->is('admin/*');
        
        // Get user based on whether it's admin or regular user
        $user = $isAdminRoute ? $request->user('admin') : $request->user();
        
        $permissions = $user?->roles?->flatMap(function ($role) {
            return $role->permissions->pluck('name');
        })->unique();

        return [
            ...parent::share($request),
            'auth' => [
                'user' => fn() => $user
                    ? $user->load(['notifications' => function ($query) {
                        $query->latest()->take(10); // limit if needed
                    }])
                    : null,
                'permissions' => $permissions,
            ],
            'siteSettings' => [
                'site_title' => SiteSettingHelper::getSiteTitle(),
                'site_description' => SiteSettingHelper::getSiteDescription(),
                'site_logo' => SiteSettingHelper::getSiteLogo(),
                'footer_logo' => SiteSettingHelper::getFooterLogo(),
                'favicon' => SiteSettingHelper::getFavicon(),
                'contact_email' => SiteSettingHelper::getContactEmail(),
                'contact_phone' => SiteSettingHelper::get('contact_phone', '+91 98765 43210'),
                'contact_address' => SiteSettingHelper::get('contact_address', '123 Tech Street, Digital City'),
                'support_hours' => SiteSettingHelper::get('support_hours', 'Monday – Saturday, 9:00 AM – 7:00 PM'),
                'company_name' => SiteSettingHelper::getCompanyName(),
                'copyright_text' => SiteSettingHelper::getCopyrightText(),
                'from_name' => SiteSettingHelper::getFromName(),
                'from_email' => SiteSettingHelper::getFromEmail(),
                'facebook_url' => SiteSettingHelper::get('facebook_url', ''),
                'twitter_url' => SiteSettingHelper::get('twitter_url', ''),
                'linkedin_url' => SiteSettingHelper::get('linkedin_url', ''),
                'instagram_url' => SiteSettingHelper::get('instagram_url', ''),
            ],
        ];
    }
}
