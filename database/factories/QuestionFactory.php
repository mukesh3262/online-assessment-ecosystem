<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Models\Question;
use App\Models\QuestionAnswer;
use App\Models\QuestionOption;
use App\Models\QuestionTag;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Question>
 */
class QuestionFactory extends Factory
{
    protected $model = Question::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $status = fake()->randomElement([Question::STATUS_PENDING, Question::STATUS_APPROVED, Question::STATUS_REJECTED]);

        return [
            'uuid' => fake()->uuid(),
            'type' => fake()->randomElement(['mcq', 'blanks']),
            'question' => fake()->sentence(),
            'solution' => fake()->text(),
            'status' => $status,
            'rejection_reason' => $status === Question::STATUS_REJECTED ? fake()->text() : null,
            'is_active' => mt_rand(0, 1),
        ];
    }

    public function configure()
    {
        return $this->afterCreating(function (Question $question) {
            QuestionTag::create([
                'question_id' => $question->id,
                'tag' => fake()->word(),
            ]);

            if ($question->type === 'mcq') {
                // Create 4 options (1 correct, 3 incorrect)
                QuestionOption::factory(3)->create([
                    'question_id' => $question->id,
                    'is_correct' => false,
                ]);

                // Ensure at least 1 correct answer
                QuestionOption::factory()->create([
                    'question_id' => $question->id,
                    'is_correct' => true,
                ]);
            } elseif ($question->type === 'blanks') {
                // Create ONLY 1 answer
                QuestionAnswer::factory()->create([
                    'question_id' => $question->id,
                ]);
            }
        });
    }
}
