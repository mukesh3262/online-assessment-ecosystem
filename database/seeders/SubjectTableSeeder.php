<?php

namespace Database\Seeders;

use App\Models\Subject;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Schema;

class SubjectTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        Schema::disableForeignKeyConstraints();
        Subject::truncate();
        Schema::enableForeignKeyConstraints();
        
        Subject::insert([
            [
                'uuid' => fake()->uuid(),
                'name' => 'Physics',
                'description' => NULL,
                'is_active' => Subject::ACTIVE,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'uuid' => fake()->uuid(),
                'name' => 'Chemistry',
                'description' => NULL,
                'is_active' => Subject::ACTIVE,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'uuid' => fake()->uuid(),
                'name' => 'Biology',
                'description' => NULL,
                'is_active' => Subject::ACTIVE,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'uuid' => fake()->uuid(),
                'name' => 'Maths',
                'description' => NULL,
                'is_active' => Subject::ACTIVE,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
