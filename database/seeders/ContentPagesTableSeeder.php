<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\ContentPage;
use Illuminate\Database\Seeder;

class ContentPagesTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        ContentPage::insert([
            [
                'uuid' => fake()->uuid(),
                'title' => 'Privacy Policy',
                'slug' => 'privacy-policy',
                'content' => '<p>Privacy Policy Content</p>',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'uuid' => fake()->uuid(),
                'title' => 'Terms & Conditions',
                'slug' => 'terms-conditions',
                'content' => '<p>Terms & Conditions Content</p>',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'uuid' => fake()->uuid(),
                'title' => 'About Us',
                'slug' => 'about-us',
                'content' => '<p>About Us Content</p>',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
