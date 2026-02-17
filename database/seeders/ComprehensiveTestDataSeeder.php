<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class ComprehensiveTestDataSeeder extends Seeder
{
    /**
     * Run the database seeds to populate all modules with comprehensive test data.
     */
    public function run(): void
    {
        $this->command->info('Starting comprehensive test data seeding...');

        // Core system data (if not already exists)
        $this->call([
            RolesTableSeeder::class,
            PermissionsTableSeeder::class,
            AdminsTableSeeder::class,
            SubjectTableSeeder::class,
        ]);

        // Academic content hierarchy
        $this->call([
            ChaptersTableSeeder::class,
            QuestionsTableSeeder::class,
        ]);

        // User management
        $this->call([
            StudentsTableSeeder::class,
        ]);

        // Exam system
        $this->call([
            ExamsTableSeeder::class,
        ]);

        // Content management
        $this->call([
            ContentPagesTableSeeder::class,
            FaqsTableSeeder::class,
        ]);

        // Site configuration
        $this->call([
            SiteSettingsSeeder::class,
        ]);

        $this->command->info('Comprehensive test data seeding completed!');
        $this->showDataSummary();
    }

    private function showDataSummary(): void
    {
        $this->command->info('');
        $this->command->info('=== DATA SUMMARY ===');
        $this->command->info('Users (Students): ' . \App\Models\User::count());
        $this->command->info('Admins: ' . \App\Models\Admin::count());
        $this->command->info('Subjects: ' . \App\Models\Subject::count());
        $this->command->info('Chapters: ' . \App\Models\Chapter::count());
        $this->command->info('Questions: ' . \App\Models\Question::count());
        $this->command->info('Question Options: ' . \App\Models\QuestionOption::count());
        $this->command->info('Exams: ' . \App\Models\Exam::count());
        $this->command->info('FAQs: ' . \App\Models\Faq::count());
        $this->command->info('Content Pages: ' . \App\Models\ContentPage::count());
        $this->command->info('');
        $this->command->info('Test data is now ready for comprehensive application testing!');
        $this->command->info('Login credentials:');
        $this->command->info('Admin: admin@example.com / admin@spaceo');
        $this->command->info('Students: Use any student email with password "student123"');
    }
}