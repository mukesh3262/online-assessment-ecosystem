<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SiteSettingsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $settings = [
            // General Settings
            'site_title' => 'XamNow',
            'site_description' => 'Dedicated to student success, offering access to over 5K+ assessments and practice tests. Helping students prepare for exams and track their progress.',
            'site_keywords' => 'online assessment, exams, practice tests, student portal, education, learning management',
            'site_logo' => 'images/logo.svg',
            'favicon' => 'favicon.ico',
            'footer_logo' => 'images/footerlogo.svg',
            'copyright_text' => 'All rights reserved.',

            // Contact Information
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

            // Email Settings
            'from_name' => 'XamNow',
            'from_email' => 'noreply@xamnow.com',

            // Exam Settings
            'exam_remind_notification_time' => '30', // Minutes before exam to send reminder
        ];

        foreach ($settings as $key => $value) {
            Setting::updateOrCreate(
                ['key' => $key],
                [
                    'values' => ['value' => $value],
                    'is_active' => Setting::IS_ACTIVE,
                ]
            );
        }

        $this->command->info('Site settings seeded successfully!');
    }
}