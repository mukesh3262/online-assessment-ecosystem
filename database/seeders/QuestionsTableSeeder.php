<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Question;
use App\Models\Subject;
use App\Models\Chapter;
use App\Models\QuestionOption;
use Carbon\Carbon;

class QuestionsTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $subjects = Subject::pluck('id', 'name')->toArray();
        $chapters = Chapter::all();
        
        $questionsCount = 0;

        // Physics Questions
        if (isset($subjects['Physics'])) {
            $physicsChapters = $chapters->whereIn('name', [
                'Mechanics', 'Thermodynamics', 'Electrostatics', 'Current Electricity',
                'Magnetic Effects of Electric Current', 'Electromagnetic Induction'
            ]);

            foreach ($physicsChapters as $chapter) {
                $questions = $this->getPhysicsQuestions($subjects['Physics'], $chapter->id);
                foreach ($questions as $questionData) {
                    $options = $questionData['options'];
                    $correctAnswer = $questionData['correct_answer'];
                    unset($questionData['options'], $questionData['correct_answer']);
                    
                    $question = Question::create($questionData);
                    $this->createQuestionOptions($question->id, $options, $correctAnswer);
                    $questionsCount++;
                }
            }
        }

        // Chemistry Questions
        if (isset($subjects['Chemistry'])) {
            $chemistryChapters = $chapters->whereIn('name', [
                'Atomic Structure', 'Chemical Bonding and Molecular Structure', 'States of Matter',
                'Chemical Thermodynamics', 'Chemical Equilibrium', 'Redox Reactions'
            ]);

            foreach ($chemistryChapters as $chapter) {
                $questions = $this->getChemistryQuestions($subjects['Chemistry'], $chapter->id);
                foreach ($questions as $questionData) {
                    $options = $questionData['options'];
                    $correctAnswer = $questionData['correct_answer'];
                    unset($questionData['options'], $questionData['correct_answer']);
                    
                    $question = Question::create($questionData);
                    $this->createQuestionOptions($question->id, $options, $correctAnswer);
                    $questionsCount++;
                }
            }
        }

        // Mathematics Questions
        if (isset($subjects['Maths'])) {
            $mathChapters = $chapters->whereIn('name', [
                'Complex Numbers and Quadratic Equations', 'Matrices and Determinants',
                'Permutations and Combinations', 'Sequences and Series', 'Integral Calculus'
            ]);

            foreach ($mathChapters as $chapter) {
                $questions = $this->getMathematicsQuestions($subjects['Maths'], $chapter->id);
                foreach ($questions as $questionData) {
                    $options = $questionData['options'];
                    $correctAnswer = $questionData['correct_answer'];
                    unset($questionData['options'], $questionData['correct_answer']);
                    
                    $question = Question::create($questionData);
                    $this->createQuestionOptions($question->id, $options, $correctAnswer);
                    $questionsCount++;
                }
            }
        }

        // Biology Questions
        if (isset($subjects['Biology'])) {
            $biologyChapters = $chapters->whereIn('name', [
                'The Living World', 'Cell - The Unit of Life', 'Plant Kingdom',
                'Animal Kingdom', 'Human Reproduction', 'Evolution'
            ]);

            foreach ($biologyChapters as $chapter) {
                $questions = $this->getBiologyQuestions($subjects['Biology'], $chapter->id);
                foreach ($questions as $questionData) {
                    $options = $questionData['options'];
                    $correctAnswer = $questionData['correct_answer'];
                    unset($questionData['options'], $questionData['correct_answer']);
                    
                    $question = Question::create($questionData);
                    $this->createQuestionOptions($question->id, $options, $correctAnswer);
                    $questionsCount++;
                }
            }
        }

        $this->command->info("Created {$questionsCount} questions with options successfully!");
    }

    private function getPhysicsQuestions($subjectId, $chapterId): array
    {
        return [
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'JEE',
                'question' => 'A body of mass 10 kg is moving with velocity 20 m/s. What is its kinetic energy?',
                'solution' => 'K.E = (1/2) × m × v² = (1/2) × 10 × 20² = 2000 J',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Kinetic Energy',
                'complexity' => 1,
                'options' => ['1000 J', '2000 J', '3000 J', '4000 J'],
                'correct_answer' => 1, // 0-based index
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'JEE',
                'question' => 'The dimensional formula of force is:',
                'solution' => 'Force = Mass × Acceleration = [M] × [LT⁻²] = [MLT⁻²]',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Dimensional Analysis',
                'complexity' => 1,
                'options' => ['[MLT⁻²]', '[ML²T⁻²]', '[MLT⁻¹]', '[ML²T⁻¹]'],
                'correct_answer' => 0,
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'JEE',
                'question' => 'A projectile is launched at an angle of 45° with initial velocity 20 m/s. What is the maximum height reached? (g = 10 m/s²)',
                'solution' => 'H = (v²sin²θ)/(2g) = (20² × sin²45°)/(2×10) = (400 × 0.5)/20 = 10 m',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Projectile Motion',
                'complexity' => 2,
                'options' => ['5 m', '10 m', '15 m', '20 m'],
                'correct_answer' => 1,
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
        ];
    }

    private function getChemistryQuestions($subjectId, $chapterId): array
    {
        return [
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'JEE',
                'question' => 'The atomic number of carbon is:',
                'solution' => 'Carbon has 6 protons, so its atomic number is 6.',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Atomic Number',
                'complexity' => 1,
                'options' => ['4', '6', '8', '12'],
                'correct_answer' => 1,
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'JEE',
                'question' => 'Which of the following has maximum ionic character?',
                'solution' => 'Ionic character increases with increasing electronegativity difference. CsF has the maximum difference.',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Ionic Character',
                'complexity' => 2,
                'options' => ['NaCl', 'KBr', 'CsF', 'LiI'],
                'correct_answer' => 2,
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
        ];
    }

    private function getMathematicsQuestions($subjectId, $chapterId): array
    {
        return [
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'JEE',
                'question' => 'If z = 3 + 4i, then |z| is:',
                'solution' => '|z| = √(3² + 4²) = √(9 + 16) = √25 = 5',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Modulus of Complex Number',
                'complexity' => 1,
                'options' => ['3', '4', '5', '7'],
                'correct_answer' => 2,
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'JEE',
                'question' => 'The value of ∫₀¹ x²dx is:',
                'solution' => '∫x²dx = x³/3. So ∫₀¹ x²dx = [x³/3]₀¹ = 1/3 - 0 = 1/3',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Definite Integration',
                'complexity' => 2,
                'options' => ['1/2', '1/3', '1/4', '1'],
                'correct_answer' => 1,
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
        ];
    }

    private function getBiologyQuestions($subjectId, $chapterId): array
    {
        return [
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'NEET',
                'question' => 'The basic unit of life is:',
                'solution' => 'Cell is the basic structural and functional unit of life.',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Cell Theory',
                'complexity' => 1,
                'options' => ['Tissue', 'Cell', 'Organ', 'Organism'],
                'correct_answer' => 1,
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
            [
                'subject_id' => $subjectId,
                'chapter_id' => $chapterId,
                'type' => 'mcq',
                'assessment_class' => 'NEET',
                'question' => 'Mitochondria is known as:',
                'solution' => 'Mitochondria produces ATP through cellular respiration, hence called powerhouse of cell.',
                'status' => 'approved',
                'is_active' => 1,
                'sub_topic' => 'Cell Organelles',
                'complexity' => 1,
                'options' => ['Kitchen of cell', 'Powerhouse of cell', 'Control center', 'Factory of cell'],
                'correct_answer' => 1,
                'created_at' => Carbon::now()->subDays(rand(1, 30)),
            ],
        ];
    }

    private function createQuestionOptions($questionId, $options, $correctAnswerIndex): void
    {
        foreach ($options as $index => $optionText) {
            QuestionOption::create([
                'question_id' => $questionId,
                'option' => $optionText,
                'type' => 'text',
                'order' => $index + 1,
                'is_correct' => $index === $correctAnswerIndex ? 1 : 0,
            ]);
        }
    }
}