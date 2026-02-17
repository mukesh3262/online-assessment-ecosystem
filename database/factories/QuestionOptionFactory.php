<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\QuestionOption;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\QuestionOption>
 */
class QuestionOptionFactory extends Factory
{
    protected $model = QuestionOption::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $isCorrect = fake()->randomElement([0, 1]);
        $optionType = fake()->randomElement(['text', 'image']);

        return [
            'uuid' => fake()->uuid(),
            'option' => $optionType === 'text' ? fake()->word() : fake()->randomElement(['1.png', '2.png', '3.png', '4.png', '5.png']),
            'type' => $optionType,
            'order' => fake()->numberBetween(1, 4),
            'is_correct' => $isCorrect,
            'marks' => $isCorrect ? 4 : -1,
        ];
    }
}
