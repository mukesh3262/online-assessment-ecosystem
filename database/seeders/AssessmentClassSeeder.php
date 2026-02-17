<?php

namespace Database\Seeders;

use App\Models\AssessmentClass;
use Illuminate\Database\Seeder;

class AssessmentClassSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $classes = [
            [
                'name' => 'X',
                'display_name' => 'Class X (10th Grade)',
                'description' => '10th standard students',
                'sort_order' => 10,
                'is_active' => true,
            ],
            [
                'name' => 'XI',
                'display_name' => 'Class XI (11th Grade)',
                'description' => '11th standard students',
                'sort_order' => 11,
                'is_active' => true,
            ],
            [
                'name' => 'XII',
                'display_name' => 'Class XII (12th Grade)',
                'description' => '12th standard students',
                'sort_order' => 12,
                'is_active' => true,
            ],
            [
                'name' => 'IX',
                'display_name' => 'Class IX (9th Grade)',
                'description' => '9th standard students',
                'sort_order' => 9,
                'is_active' => true,
            ],
            [
                'name' => 'VIII',
                'display_name' => 'Class VIII (8th Grade)',
                'description' => '8th standard students',
                'sort_order' => 8,
                'is_active' => true,
            ],
        ];

        foreach ($classes as $class) {
            AssessmentClass::updateOrCreate(
                ['name' => $class['name']],
                $class
            );
        }
    }
}
