<?php

namespace Database\Factories;

use App\Models\Exam;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Exam>
 */
class ExamFactory extends Factory
{
    protected $model = Exam::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'uuid' => Str::uuid(),
            'code' => strtoupper(Str::random(8)), // Generates an 8-character uppercase random string
            'name' => $this->faker->sentence(3), // Generates a 3-word title
            'start_date' => $this->faker->dateTimeBetween('-1 month', '+1 month'), // Start date within 1 month past or future
            'end_date' => $this->faker->dateTimeBetween('+1 month', '+6 months'), // End date in the next 1-6 months
            'duration' => $this->faker->numberBetween(30, 180), // Duration in minutes (30-180)
            'type' => $this->faker->randomElement(['mock', 'live']), // Random type
            'assessment_class' => $this->faker->randomElement(['A', 'B', 'C', 'D']), // Random class type
            'attachment' => $this->faker->optional()->imageUrl(), // Optional fake image URL
            'overview' => $this->faker->paragraph(3), // Generates 3 paragraphs of text
            'instructions' => $this->faker->text(200), // Generates instruction text up to 200 characters
            'question_format' => $this->faker->randomElement(['MCQ', 'Descriptive', 'Mixed']), // Random question format
            'exam_status' => $this->faker->randomElement(['scheduled', 'active', 'completed']), // Example: 0 = pending, 1 = active, 2 = completed
            'verification_status' => $this->faker->randomElement(['pending', 'approved', 'rejected']), // 0 = unverified, 1 = verified, 2 = rejected
            'rejection_reason' => $this->faker->optional()->sentence(), // Optional rejection reason
        ];

    }
}
