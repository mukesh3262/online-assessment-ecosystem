<?php

namespace Database\Seeders;

use App\Models\Question;
use App\Models\Subject;
use App\Models\Chapter;
use App\Models\AssessmentClass;
use Illuminate\Database\Seeder;

class CorrectQuestionSeeder extends Seeder
{
    public function run()
    {
        // Get existing data
        $subjects = Subject::all();
        $chapters = Chapter::all();
        $assessmentClasses = AssessmentClass::all();

        if ($subjects->isEmpty()) {
            $this->command->error('No subjects found. Please run subject seeder first.');
            return;
        }

        $sampleQuestions = [
            [
                'question' => 'A particle moves in a straight line with constant acceleration. If it covers 20 m in the first 2 seconds, find the acceleration assuming initial velocity is zero.',
                'solution' => 'Using equation s = ut + (1/2)at² with u = 0, s = 20m, t = 2s: 20 = 0 + (1/2)a(4), therefore a = 10 m/s²'
            ],
            [
                'question' => 'What is the hybridization of carbon in methane (CH₄) molecule?',
                'solution' => 'Carbon in methane forms 4 sigma bonds with hydrogen atoms, requiring sp³ hybridization with tetrahedral geometry.'
            ],
            [
                'question' => 'Find the derivative of f(x) = x² + 3x + 2 with respect to x.',
                'solution' => 'Using power rule: d/dx(x²) = 2x, d/dx(3x) = 3, d/dx(2) = 0. Therefore, f\'(x) = 2x + 3.'
            ],
            [
                'question' => 'What is the primary function of mitochondria in a eukaryotic cell?',
                'solution' => 'Mitochondria are the powerhouse of the cell, producing ATP through cellular respiration and providing energy for cellular processes.'
            ],
            [
                'question' => 'Calculate the electric field at a distance of 2 m from a point charge of 10 μC in vacuum.',
                'solution' => 'Using E = kq/r², where k = 9×10⁹ Nm²/C², q = 10×10⁻⁶ C, r = 2m: E = (9×10⁹)(10×10⁻⁶)/(4) = 2.25×10⁴ N/C'
            ],
            [
                'question' => 'Which of the following is a strong acid: HCl, CH₃COOH, NH₃, or H₂O?',
                'solution' => 'HCl (hydrochloric acid) is a strong acid as it completely dissociates in water, unlike the weak acids and bases listed.'
            ],
            [
                'question' => 'Find the area under the curve y = x² from x = 0 to x = 3.',
                'solution' => 'Area = ∫₀³ x² dx = [x³/3]₀³ = 27/3 - 0 = 9 square units'
            ],
            [
                'question' => 'Name the process by which green plants synthesize glucose from carbon dioxide and water.',
                'solution' => 'Photosynthesis: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂, occurring in chloroplasts using chlorophyll.'
            ],
            [
                'question' => 'A 5 kg mass is acted upon by a net force of 20 N. Calculate the acceleration.',
                'solution' => 'Using Newton\'s second law F = ma: a = F/m = 20N/5kg = 4 m/s²'
            ],
            [
                'question' => 'What type of chemical reaction is: 2Na + Cl₂ → 2NaCl?',
                'solution' => 'This is a synthesis or combination reaction where two or more reactants combine to form a single product.'
            ]
        ];

        // Create 150 questions
        for ($i = 0; $i < 150; $i++) {
            $baseQuestion = $sampleQuestions[$i % count($sampleQuestions)];
            $randomSubject = $subjects->random();
            $randomChapter = $chapters->where('subject_id', $randomSubject->id)->first();
            $randomClass = $assessmentClasses->random();
            
            // If no chapter for this subject, use any chapter or null
            if (!$randomChapter) {
                $randomChapter = $chapters->random();
            }

            Question::create([
                'subject_id' => $randomSubject->id,
                'chapter_id' => $randomChapter ? $randomChapter->id : null,
                'code' => 'Q-' . str_pad($i + 1, 4, '0', STR_PAD_LEFT),
                'type' => Question::TYPE_MCQ,
                'assessment_class' => $randomClass ? $randomClass->id : null,
                'question' => "Question " . ($i + 1) . ": " . $baseQuestion['question'],
                'solution' => $baseQuestion['solution'],
                'status' => rand(0, 10) > 2 ? Question::STATUS_APPROVED : Question::STATUS_PENDING,
                'positive_marks' => rand(1, 4),
                'negative_marks' => rand(0, 1) ? 0.25 : 0,
                'not_attempted_marks' => 0,
                'is_active' => rand(0, 20) > 1, // 95% active
                'sub_topic' => 'General Topic',
                'complexity' => ['Easy', 'Medium', 'Hard'][array_rand(['Easy', 'Medium', 'Hard'])],
                'created_at' => now()->subDays(rand(0, 100)),
                'updated_at' => now()->subDays(rand(0, 30))
            ]);
        }

        $this->command->info('Created 150 questions with correct field structure!');
    }
}