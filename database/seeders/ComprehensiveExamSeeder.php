<?php

namespace Database\Seeders;

use App\Models\Exam;
use App\Models\Subject;
use App\Models\Question;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class ComprehensiveExamSeeder extends Seeder
{
    public function run()
    {
        $subjects = Subject::all();
        
        if ($subjects->isEmpty()) {
            $this->command->error('No subjects found. Please run subject seeder first.');
            return;
        }

        // JEE Main Mock Tests (7 exams)
        $this->createJEEMainMockTests();

        // NEET Mock Tests (7 exams)
        $this->createNEETMockTests();

        // Subject-wise Tests (15 exams)
        $this->createSubjectWiseTests();

        // Chapter-wise Quick Tests (10 exams)
        $this->createChapterWiseTests();

        $this->command->info('Created 39 comprehensive exams with realistic scheduling and configurations!');
    }

    private function createJEEMainMockTests()
    {
        $examTitles = [
            'JEE Main Mock Test - 2024 Series 1',
            'JEE Main Mock Test - 2024 Series 2',
            'JEE Main Mock Test - 2024 Series 3',
            'JEE Main Mock Test - Advanced Pattern',
            'JEE Main Mock Test - Revision Series',
            'JEE Main Mock Test - Final Preparation',
            'JEE Main Mock Test - All India Ranking'
        ];

        for ($i = 0; $i < 7; $i++) {
            $startDate = now()->addDays(rand(-30, 60)); // Past, present, or future exams
            $status = $startDate < now() ? (rand(0, 1) ? 'completed' : 'ongoing') : 'upcoming';
            
            if ($status === 'completed') {
                $endDate = $startDate->copy()->addHours(3);
            } elseif ($status === 'ongoing') {
                $endDate = now()->addHours(rand(1, 2));
            } else {
                $endDate = $startDate->copy()->addHours(3);
            }

            Exam::create([
                'title' => $examTitles[$i],
                'description' => 'Comprehensive JEE Main mock test covering Physics, Chemistry, and Mathematics. Pattern exactly matches the official JEE Main exam with 75 questions (25 each subject) and 3 hours duration.',
                'type' => 'mock_test',
                'exam_category' => 'JEE',
                'total_questions' => 75,
                'total_marks' => 300,
                'duration' => 180, // 3 hours in minutes
                'negative_marking' => true,
                'negative_marks' => 1, // -1 for each wrong answer
                'passing_marks' => 90, // 30% passing criteria
                'start_date' => $startDate,
                'end_date' => $endDate,
                'registration_start_date' => $startDate->copy()->subDays(7),
                'registration_end_date' => $startDate->copy()->subHours(1),
                'result_declaration_date' => $endDate->copy()->addHours(2),
                'instructions' => json_encode([
                    'Total questions: 75 (Physics: 25, Chemistry: 25, Mathematics: 25)',
                    'Each question carries 4 marks',
                    'There is negative marking of 1 mark for each incorrect answer',
                    'Use of calculator is not permitted',
                    'Rough work can be done in the space provided',
                    'Click SUBMIT to finish the exam'
                ]),
                'exam_pattern' => json_encode([
                    'Physics' => ['questions' => 25, 'marks' => 100, 'duration' => 60],
                    'Chemistry' => ['questions' => 25, 'marks' => 100, 'duration' => 60],
                    'Mathematics' => ['questions' => 25, 'marks' => 100, 'duration' => 60]
                ]),
                'status' => $status,
                'is_public' => true,
                'is_free' => $i < 2, // First 2 exams are free
                'price' => $i >= 2 ? rand(100, 500) : 0,
                'max_attempts' => 1,
                'shuffle_questions' => true,
                'show_result_immediately' => false,
                'allow_review' => true,
                'proctoring_enabled' => rand(0, 1),
                'created_by' => rand(1, 3),
                'meta_data' => json_encode([
                    'difficulty_level' => 'High',
                    'target_audience' => 'JEE Aspirants',
                    'preparation_tips' => 'Focus on concept clarity and time management',
                    'syllabus_coverage' => '100% JEE Main Syllabus'
                ]),
                'tags' => json_encode(['JEE', 'Mock Test', 'Full Syllabus', 'Ranking']),
                'created_at' => now()->subDays(rand(0, 90)),
                'updated_at' => now()->subDays(rand(0, 30))
            ]);
        }
    }

    private function createNEETMockTests()
    {
        $examTitles = [
            'NEET Mock Test - 2024 Series A',
            'NEET Mock Test - 2024 Series B',
            'NEET Mock Test - 2024 Series C',
            'NEET Mock Test - Biology Focus',
            'NEET Mock Test - PCB Integrated',
            'NEET Mock Test - Final Countdown',
            'NEET Mock Test - All India Test'
        ];

        for ($i = 0; $i < 7; $i++) {
            $startDate = now()->addDays(rand(-20, 50));
            $status = $startDate < now() ? (rand(0, 1) ? 'completed' : 'ongoing') : 'upcoming';
            
            if ($status === 'completed') {
                $endDate = $startDate->copy()->addHours(3)->addMinutes(20);
            } elseif ($status === 'ongoing') {
                $endDate = now()->addHours(rand(1, 3));
            } else {
                $endDate = $startDate->copy()->addHours(3)->addMinutes(20);
            }

            Exam::create([
                'title' => $examTitles[$i],
                'description' => 'Complete NEET mock test with 180 questions covering Physics (45), Chemistry (45), and Biology (90). Duration: 3 hours 20 minutes as per official NEET pattern.',
                'type' => 'mock_test',
                'exam_category' => 'NEET',
                'total_questions' => 180,
                'total_marks' => 720,
                'duration' => 200, // 3 hours 20 minutes
                'negative_marking' => true,
                'negative_marks' => 1,
                'passing_marks' => 144, // 20% passing criteria
                'start_date' => $startDate,
                'end_date' => $endDate,
                'registration_start_date' => $startDate->copy()->subDays(5),
                'registration_end_date' => $startDate->copy()->subHours(1),
                'result_declaration_date' => $endDate->copy()->addHours(3),
                'instructions' => json_encode([
                    'Total questions: 180 (Physics: 45, Chemistry: 45, Biology: 90)',
                    'Each question carries 4 marks',
                    'Negative marking: -1 for incorrect answers',
                    'Time duration: 3 hours 20 minutes',
                    'OMR sheet based marking pattern',
                    'No calculators or electronic devices allowed'
                ]),
                'exam_pattern' => json_encode([
                    'Physics' => ['questions' => 45, 'marks' => 180, 'duration' => 65],
                    'Chemistry' => ['questions' => 45, 'marks' => 180, 'duration' => 65],
                    'Biology' => ['questions' => 90, 'marks' => 360, 'duration' => 70]
                ]),
                'status' => $status,
                'is_public' => true,
                'is_free' => $i < 3, // First 3 exams are free
                'price' => $i >= 3 ? rand(150, 600) : 0,
                'max_attempts' => 1,
                'shuffle_questions' => true,
                'show_result_immediately' => false,
                'allow_review' => true,
                'proctoring_enabled' => rand(0, 1),
                'created_by' => rand(1, 3),
                'meta_data' => json_encode([
                    'difficulty_level' => 'High',
                    'target_audience' => 'NEET Aspirants',
                    'preparation_tips' => 'Equal focus on all three subjects, Biology carries double weightage',
                    'syllabus_coverage' => '100% NEET Syllabus'
                ]),
                'tags' => json_encode(['NEET', 'Mock Test', 'Medical Entrance', 'Biology', 'PCB']),
                'created_at' => now()->subDays(rand(0, 80)),
                'updated_at' => now()->subDays(rand(0, 25))
            ]);
        }
    }

    private function createSubjectWiseTests()
    {
        $subjects = Subject::all();
        $testTypes = [
            'Physics' => [
                'Physics Mastery Test - Mechanics',
                'Physics Mastery Test - Thermodynamics',
                'Physics Mastery Test - Electromagnetism',
                'Physics Mastery Test - Optics & Waves'
            ],
            'Chemistry' => [
                'Chemistry Excellence Test - Organic',
                'Chemistry Excellence Test - Inorganic',
                'Chemistry Excellence Test - Physical',
                'Chemistry Excellence Test - Coordination'
            ],
            'Mathematics' => [
                'Mathematics Power Test - Calculus',
                'Mathematics Power Test - Algebra',
                'Mathematics Power Test - Coordinate Geometry',
                'Mathematics Power Test - Statistics'
            ],
            'Biology' => [
                'Biology Focus Test - Human Physiology',
                'Biology Focus Test - Plant Biology',
                'Biology Focus Test - Genetics'
            ]
        ];

        $totalTests = 0;
        foreach ($testTypes as $subject => $tests) {
            foreach ($tests as $testTitle) {
                if ($totalTests >= 15) break 2; // Limit to 15 tests total

                $startDate = now()->addDays(rand(-40, 40));
                $duration = rand(60, 120); // 1-2 hours
                $status = $startDate < now() ? (rand(0, 1) ? 'completed' : 'ongoing') : 'upcoming';
                
                if ($status === 'completed') {
                    $endDate = $startDate->copy()->addMinutes($duration);
                } elseif ($status === 'ongoing') {
                    $endDate = now()->addMinutes(rand(30, 90));
                } else {
                    $endDate = $startDate->copy()->addMinutes($duration);
                }

                $subjectModel = Subject::where('name', $subject)->first();
                $questionsCount = rand(25, 50);

                Exam::create([
                    'title' => $testTitle,
                    'description' => "Focused test on {$subject} covering specific topics and concepts. Designed to strengthen subject-specific knowledge and problem-solving skills.",
                    'type' => 'subject_test',
                    'exam_category' => strpos($testTitle, 'Biology') !== false ? 'NEET' : 'JEE',
                    'total_questions' => $questionsCount,
                    'total_marks' => $questionsCount * 4,
                    'duration' => $duration,
                    'negative_marking' => rand(0, 1),
                    'negative_marks' => 0.25,
                    'passing_marks' => ($questionsCount * 4) * 0.33, // 33% passing
                    'start_date' => $startDate,
                    'end_date' => $endDate,
                    'registration_start_date' => $startDate->copy()->subDays(3),
                    'registration_end_date' => $startDate->copy()->subMinutes(30),
                    'result_declaration_date' => $endDate->copy()->addMinutes(30),
                    'instructions' => json_encode([
                        "Subject-specific test focusing on {$subject}",
                        "Total questions: {$questionsCount}",
                        "Duration: " . floor($duration/60) . " hours " . ($duration%60) . " minutes",
                        "Detailed explanations provided after submission",
                        "Focus on conceptual understanding"
                    ]),
                    'exam_pattern' => json_encode([
                        $subject => ['questions' => $questionsCount, 'marks' => $questionsCount * 4, 'duration' => $duration]
                    ]),
                    'status' => $status,
                    'is_public' => true,
                    'is_free' => rand(0, 1),
                    'price' => rand(0, 1) ? 0 : rand(50, 200),
                    'max_attempts' => rand(1, 3),
                    'shuffle_questions' => true,
                    'show_result_immediately' => true,
                    'allow_review' => true,
                    'proctoring_enabled' => false,
                    'created_by' => rand(1, 3),
                    'meta_data' => json_encode([
                        'difficulty_level' => ['Medium', 'Hard'][array_rand(['Medium', 'Hard'])],
                        'target_audience' => $subject . ' focused students',
                        'subject_focus' => $subject,
                        'concept_coverage' => 'Specific topics within ' . $subject
                    ]),
                    'tags' => json_encode([$subject, 'Subject Test', 'Concept Building']),
                    'created_at' => now()->subDays(rand(0, 70)),
                    'updated_at' => now()->subDays(rand(0, 20))
                ]);

                $totalTests++;
            }
        }
    }

    private function createChapterWiseTests()
    {
        $chapterTests = [
            'Quick Test: Mechanics Fundamentals',
            'Quick Test: Organic Reactions',
            'Quick Test: Calculus Applications',
            'Quick Test: Cell Biology Basics',
            'Quick Test: Electromagnetic Induction',
            'Quick Test: Chemical Equilibrium',
            'Quick Test: Probability & Statistics',
            'Quick Test: Human Reproduction',
            'Quick Test: Modern Physics Concepts',
            'Quick Test: Coordination Chemistry'
        ];

        for ($i = 0; $i < 10; $i++) {
            $startDate = now()->addDays(rand(-20, 30));
            $duration = rand(30, 60); // 30-60 minutes
            $status = $startDate < now() ? (rand(0, 1) ? 'completed' : 'ongoing') : 'upcoming';
            
            if ($status === 'completed') {
                $endDate = $startDate->copy()->addMinutes($duration);
            } elseif ($status === 'ongoing') {
                $endDate = now()->addMinutes(rand(15, 45));
            } else {
                $endDate = $startDate->copy()->addMinutes($duration);
            }

            $questionsCount = rand(10, 20);
            $subjects = Subject::all();
            $randomSubject = $subjects->random();

            Exam::create([
                'title' => $chapterTests[$i],
                'description' => "Quick assessment test focusing on specific chapter concepts. Perfect for quick revision and concept checking.",
                'type' => 'quick_test',
                'exam_category' => rand(0, 1) ? 'JEE' : 'NEET',
                'total_questions' => $questionsCount,
                'total_marks' => $questionsCount * 2, // 2 marks per question
                'duration' => $duration,
                'negative_marking' => false,
                'negative_marks' => 0,
                'passing_marks' => ($questionsCount * 2) * 0.5, // 50% passing
                'start_date' => $startDate,
                'end_date' => $endDate,
                'registration_start_date' => $startDate->copy()->subDays(1),
                'registration_end_date' => $startDate->copy()->subMinutes(15),
                'result_declaration_date' => $endDate->copy()->addMinutes(10),
                'instructions' => json_encode([
                    "Quick test for rapid concept assessment",
                    "Total questions: {$questionsCount}",
                    "No negative marking",
                    "2 marks per question",
                    "Immediate results after submission",
                    "Perfect for quick revision"
                ]),
                'exam_pattern' => json_encode([
                    'Quick Assessment' => ['questions' => $questionsCount, 'marks' => $questionsCount * 2, 'duration' => $duration]
                ]),
                'status' => $status,
                'is_public' => true,
                'is_free' => true, // All quick tests are free
                'price' => 0,
                'max_attempts' => 5, // Multiple attempts allowed
                'shuffle_questions' => true,
                'show_result_immediately' => true,
                'allow_review' => true,
                'proctoring_enabled' => false,
                'created_by' => rand(1, 3),
                'meta_data' => json_encode([
                    'difficulty_level' => 'Easy',
                    'target_audience' => 'All students',
                    'test_type' => 'Quick Assessment',
                    'purpose' => 'Concept checking and quick revision'
                ]),
                'tags' => json_encode(['Quick Test', 'Revision', 'Chapter Wise', 'Free']),
                'created_at' => now()->subDays(rand(0, 50)),
                'updated_at' => now()->subDays(rand(0, 15))
            ]);
        }
    }
}