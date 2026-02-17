<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Response as InertiaResponse;
use Throwable;

class SiteSettingController extends Controller
{
    public function index(): InertiaResponse
    {
        $this->authorize('site setting list');

        $settings = Setting::all()->keyBy('key');

        // Extract settings by categories
        $generalSettings = [
            'site_title' => $settings->get('site_title')?->values ?? ['value' => 'impulse'],
            'site_description' => $settings->get('site_description')?->values ?? ['value' => 'Dedicated to student success, offering access to over 5K+ assessments and practice tests.'],
            'site_keywords' => $settings->get('site_keywords')?->values ?? ['value' => 'online assessment, exams, practice tests, student portal'],
            'site_logo' => [
                'value' => \App\Helpers\SiteSettingHelper::getSiteLogo(),
                'raw_value' => $settings->get('site_logo')?->values['value'] ?? 'images/logo.svg'
            ],
            'favicon' => [
                'value' => \App\Helpers\SiteSettingHelper::getFavicon(),
                'raw_value' => $settings->get('favicon')?->values['value'] ?? 'favicon.ico'
            ],
            'footer_logo' => [
                'value' => \App\Helpers\SiteSettingHelper::getFooterLogo(),
                'raw_value' => $settings->get('footer_logo')?->values['value'] ?? 'images/footerlogo.svg'
            ],
            'copyright_text' => $settings->get('copyright_text')?->values ?? ['value' => 'All rights reserved.'],
        ];

        $contactSettings = [
            'company_name' => $settings->get('company_name')?->values ?? ['value' => 'XamNow'],
            'contact_email' => $settings->get('contact_email')?->values ?? ['value' => 'contact@xamnow.com'],
            'support_email' => $settings->get('support_email')?->values ?? ['value' => 'support@xamnow.com'],
            'contact_phone' => $settings->get('contact_phone')?->values ?? ['value' => '+91 98765 43210'],
            'contact_address' => $settings->get('contact_address')?->values ?? ['value' => '123 Tech Street, Digital City'],
            'support_hours' => $settings->get('support_hours')?->values ?? ['value' => 'Monday – Saturday, 9:00 AM – 7:00 PM'],
            'facebook_url' => $settings->get('facebook_url')?->values ?? ['value' => ''],
            'twitter_url' => $settings->get('twitter_url')?->values ?? ['value' => ''],
            'linkedin_url' => $settings->get('linkedin_url')?->values ?? ['value' => ''],
            'instagram_url' => $settings->get('instagram_url')?->values ?? ['value' => ''],
        ];

        $emailSettings = [
            'from_name' => $settings->get('from_name')?->values ?? ['value' => 'XamNow'],
            'from_email' => $settings->get('from_email')?->values ?? ['value' => 'noreply@xamnow.com'],
        ];

        $examSettings = [
            'exam_remind_notification_time' => $settings->get('exam_remind_notification_time')?->values ?? ['value' => '30'],
        ];

        return inertia('Admin/SiteSetting/Index', [
            'generalSettings' => $generalSettings,
            'contactSettings' => $contactSettings,
            'emailSettings' => $emailSettings,
            'examSettings' => $examSettings,
            'success' => session('success'),
            'error' => session('error'),
            'uuid' => session('uuid'),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $this->authorize('site setting edit');
        
        \Log::info('Site Settings Update Method Called:', [
            'user_id' => auth()->id(),
            'request_method' => $request->method(),
            'url' => $request->url(),
            'has_files' => !empty($request->allFiles()),
        ]);

        try {
            $validatedData = $request->validate([
                // General Settings
                'site_title' => 'required|string|max:255',
                'site_description' => 'required|string|max:500',
                'site_keywords' => 'required|string|max:255',
                'site_logo' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
                'favicon' => 'nullable|image|mimes:ico,png,jpg|max:512',
                'footer_logo' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
                'copyright_text' => 'required|string|max:255',
                
                // Contact Settings
                'company_name' => 'required|string|max:255',
                'contact_email' => 'required|email|max:255',
                'support_email' => 'required|email|max:255',
                'contact_phone' => 'nullable|string|max:20',
                'contact_address' => 'nullable|string|max:500',
                'support_hours' => 'nullable|string|max:255',
                'facebook_url' => 'nullable|string|max:255',
                'twitter_url' => 'nullable|string|max:255',
                'linkedin_url' => 'nullable|string|max:255',
                'instagram_url' => 'nullable|string|max:255',
                
                // Email Settings
                'from_name' => 'required|string|max:255',
                'from_email' => 'required|email|max:255',

                // Exam Settings
                'exam_remind_notification_time' => 'required|integer|min:5|max:120',
            ]);
            
            // Debug: Log what was received
            \Log::info('Site Settings Update Request:', [
                'all_data' => $request->all(),
                'validated_data' => $validatedData,
                'files' => $request->allFiles(),
            ]);

            // Handle file uploads
            $fileFields = ['site_logo', 'favicon', 'footer_logo'];
            foreach ($fileFields as $field) {
                if ($request->hasFile($field)) {
                    $file = $request->file($field);
                    $filename = uniqid($field . '_') . '.' . $file->getClientOriginalExtension();
                    
                    // Store file in public disk
                    $path = $file->storeAs('site-settings', $filename, 'public');
                    $validatedData[$field] = $path;
                    
                    // Delete old file if it exists
                    $oldSetting = Setting::where('key', $field)->first();
                    if ($oldSetting && isset($oldSetting->values['value'])) {
                        $oldPath = $oldSetting->values['value'];
                        if (Storage::disk('public')->exists($oldPath)) {
                            Storage::disk('public')->delete($oldPath);
                        }
                    }
                } else {
                    // Remove from validation data if no file uploaded
                    unset($validatedData[$field]);
                }
            }

            // Save each setting
            $updatedCount = 0;
            foreach ($validatedData as $key => $value) {
                $setting = Setting::updateOrCreate(
                    ['key' => $key],
                    [
                        'values' => ['value' => $value],
                        'is_active' => Setting::IS_ACTIVE
                    ]
                );
                $updatedCount++;
                
                \Log::info("Updated setting: {$key}", [
                    'value' => $value,
                    'setting_id' => $setting->id,
                ]);
            }
            
            // Clear site settings cache so changes take effect immediately
            \App\Helpers\SiteSettingHelper::clearCache();
            
            \Log::info("Site settings update completed", [
                'total_settings_updated' => $updatedCount,
                'cache_cleared' => true,
            ]);

            return back()->with([
                'success' => [
                    'dialog_type' => 'info',
                    'message' => "Site settings updated successfully. ({$updatedCount} settings saved)",
                ],
                'uuid' => Str::uuid(),
            ]);

        } catch (Throwable $th) {
            \Log::error('Site Settings Update Failed:', [
                'error' => $th->getMessage(),
                'trace' => $th->getTraceAsString(),
                'request_data' => $request->all(),
            ]);
            
            return back()->with([
                'error' => 'Failed to update site settings: ' . $th->getMessage(),
                'uuid' => Str::uuid(),
            ]);
        }
    }
}