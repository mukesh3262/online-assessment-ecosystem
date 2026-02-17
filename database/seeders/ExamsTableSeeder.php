<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Exam;
use App\Models\Question;
use App\Models\Subject;
use Carbon\Carbon;
use Illuminate\Support\Str;

class ExamsTableSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $subjects = Subject::pluck('id', 'name')->toArray();
        $physicsQuestions = Question::where('subject_id', $subjects['Physics'] ?? null)->limit(30)->pluck('id')->toArray();
        $chemistryQuestions = Question::where('subject_id', $subjects['Chemistry'] ?? null)->limit(30)->pluck('id')->toArray();
        $mathsQuestions = Question::where('subject_id', $subjects['Maths'] ?? null)->limit(30)->pluck('id')->toArray();
        $biologyQuestions = Question::where('subject_id', $subjects['Biology'] ?? null)->limit(30)->pluck('id')->toArray();

        $exams = [
            // JEE Main Mock Tests
            [
                'name' => 'JEE Main Mock Test 1 - Full Syllabus',
                'start_date' => Carbon::now()->addDays(3)->format('Y-m-d H:i:s'),
                'end_date' => Carbon::now()->addDays(4)->format('Y-m-d H:i:s'),
                'duration' => 180,
                'type' => 'mock',
                'assessment_class' => 'JEE',
                'overview' => 'Comprehensive mock test covering full JEE Main syllabus with Physics, Chemistry, and Mathematics.',
                'instructions' => 'This is a 3-hour mock test. Each question carries 4 marks for correct answer and -1 for incorrect answer.',
                'question_format' => 'mcq',
                'exam_status' => 'scheduled',
                'verification_status' => 'approved',
                'positive_marks' => 4,
                'negative_marks' => 1,
                'not_attempted_marks' => 0,
                'is_marking_by_exam' => 1,
                'is_rank_calculated' => 1,
                'passing_marks' => 120,
                'is_partial_marks' => 0,
                'questions' => array_merge(array_slice($physicsQuestions, 0, 25), array_slice($chemistryQuestions, 0, 25), array_slice($mathsQuestions, 0, 25)),
                'created_at' => Carbon::now()->subDays(7),
            ],
            [
                'name' => 'JEE Main Mock Test 2 - Physics Focus',
                'start_date' => Carbon::now()->addDays(7)->format('Y-m-d H:i:s'),
                'end_date' => Carbon::now()->addDays(8)->format('Y-m-d H:i:s'),
                'duration' => 120,
                'type' => 'mock',
                'assessment_class' => 'JEE',
                'overview' => 'Physics-focused mock test for JEE Main preparation covering mechanics, electricity, and modern physics.',
                'instructions' => 'This is a 2-hour physics mock test. Focus on conceptual understanding and application.',
                'question_format' => 'mcq',
                'exam_status' => 'scheduled',
                'verification_status' => 'approved',
                'positive_marks' => 4,
                'negative_marks' => 1,
                'not_attempted_marks' => 0,
                'is_marking_by_exam' => 1,
                'is_rank_calculated' => 1,
                'passing_marks' => 80,
                'is_partial_marks' => 0,
                'questions' => $physicsQuestions,
                'created_at' => Carbon::now()->subDays(6),
            ],
            [
                'name' => 'JEE Main Mock Test 3 - Mathematics Special',
                'start_date' => Carbon::now()->addDays(10)->format('Y-m-d H:i:s'),
                'end_date' => Carbon::now()->addDays(11)->format('Y-m-d H:i:s'),
                'duration' => 120,
                'type' => 'mock',
                'assessment_class' => 'JEE',
                'overview' => 'Mathematics mock test covering algebra, calculus, coordinate geometry, and trigonometry.',
                'instructions' => 'Mathematical reasoning and problem-solving skills will be tested. Be careful with calculations.',
                'question_format' => 'mcq',
                'exam_status' => 'scheduled',
                'verification_status' => 'approved',
                'positive_marks' => 4,
                'negative_marks' => 1,
                'not_attempted_marks' => 0,
                'is_marking_by_exam' => 1,
                'is_rank_calculated' => 1,
                'passing_marks' => 80,
                'is_partial_marks' => 0,
                'questions' => $mathsQuestions,
                'created_at' => Carbon::now()->subDays(5),
            ],
            // NEET Mock Tests
            [
                'name' => 'NEET Mock Test 1 - Biology Intensive',
                'start_date' => Carbon::now()->addDays(5)->format('Y-m-d H:i:s'),
                'end_date' => Carbon::now()->addDays(6)->format('Y-m-d H:i:s'),
                'duration' => 180,
                'type' => 'mock',
                'assessment_class' => 'NEET',
                'overview' => 'Comprehensive NEET mock test with emphasis on Biology, including Botany and Zoology.',
                'instructions' => 'This test covers Biology (90 questions), Physics (45 questions), and Chemistry (45 questions).',
                'question_format' => 'mcq',
                'exam_status' => 'scheduled',
                'verification_status' => 'approved',
                'positive_marks' => 4,
                'negative_marks' => 1,
                'not_attempted_marks' => 0,
                'is_marking_by_exam' => 1,
                'is_rank_calculated' => 1,
                'passing_marks' => 180,
                'is_partial_marks' => 0,
                'questions' => array_merge($biologyQuestions, array_slice($physicsQuestions, 0, 15), array_slice($chemistryQuestions, 0, 15)),
                'created_at' => Carbon::now()->subDays(4),
            ],
            // Past Exams (Completed)
            [
                'name' => 'JEE Main Practice Test - Week 1',
                'start_date' => Carbon::now()->subDays(10)->format('Y-m-d H:i:s'),
                'end_date' => Carbon::now()->subDays(9)->format('Y-m-d H:i:s'),
                'duration' => 180,
                'type' => 'mock',
                'assessment_class' => 'JEE',
                'overview' => 'Completed practice test from previous week covering basic concepts.',
                'instructions' => 'This was a foundation-level practice test.',
                'question_format' => 'mcq',
                'exam_status' => 'completed',
                'verification_status' => 'approved',
                'positive_marks' => 4,
                'negative_marks' => 1,
                'not_attempted_marks' => 0,
                'is_marking_by_exam' => 1,
                'is_rank_calculated' => 1,
                'passing_marks' => 120,
                'is_partial_marks' => 0,
                'questions' => array_merge(array_slice($physicsQuestions, 5, 20), array_slice($chemistryQuestions, 5, 20), array_slice($mathsQuestions, 5, 20)),
                'created_at' => Carbon::now()->subDays(15),
            ],
            [
                'name' => 'NEET Practice Test - Botany Focus',
                'start_date' => Carbon::now()->subDays(7)->format('Y-m-d H:i:s'),
                'end_date' => Carbon::now()->subDays(6)->format('Y-m-d H:i:s'),
                'duration' => 120,
                'type' => 'mock',
                'assessment_class' => 'NEET',
                'overview' => 'Completed botany-focused practice test covering plant biology.',
                'instructions' => 'Test focused on plant physiology, morphology, and taxonomy.',
                'question_format' => 'mcq',
                'exam_status' => 'completed',
                'verification_status' => 'approved',
                'positive_marks' => 4,
                'negative_marks' => 1,
                'not_attempted_marks' => 0,
                'is_marking_by_exam' => 1,
                'is_rank_calculated' => 1,
                'passing_marks' => 80,
                'is_partial_marks' => 0,
                'questions' => array_slice($biologyQuestions, 10, 25),
                'created_at' => Carbon::now()->subDays(12),
            ],
            // Live Exams
            [
                'name' => 'JEE Main 2025 - Session 1',
                'start_date' => Carbon::now()->addDays(30)->format('Y-m-d H:i:s'),
                'end_date' => Carbon::now()->addDays(31)->format('Y-m-d H:i:s'),
                'duration' => 180,
                'type' => 'live',
                'assessment_class' => 'JEE',
                'overview' => 'Official JEE Main 2025 Session 1 examination.',
                'instructions' => 'This is the official JEE Main examination. Strict rules apply.',
                'question_format' => 'mcq',
                'exam_status' => 'scheduled',
                'verification_status' => 'approved',
                'positive_marks' => 4,
                'negative_marks' => 1,
                'not_attempted_marks' => 0,
                'is_marking_by_exam' => 1,
                'is_rank_calculated' => 1,
                'passing_marks' => 180,
                'is_partial_marks' => 0,
                'questions' => array_merge($physicsQuestions, $chemistryQuestions, $mathsQuestions),
                'created_at' => Carbon::now()->subDays(3),
            ],
            [
                'name' => 'NEET 2025 - Official Examination',
                'start_date' => Carbon::now()->addDays(45)->format('Y-m-d H:i:s'),
                'end_date' => Carbon::now()->addDays(46)->format('Y-m-d H:i:s'),
                'duration' => 180,
                'type' => 'live',
                'assessment_class' => 'NEET',
                'overview' => 'Official NEET 2025 examination for medical college admissions.',
                'instructions' => 'Official NEET examination. Arrive 30 minutes before exam time.',
                'question_format' => 'mcq',
                'exam_status' => 'scheduled',
                'verification_status' => 'approved',
                'positive_marks' => 4,
                'negative_marks' => 1,
                'not_attempted_marks' => 0,
                'is_marking_by_exam' => 1,
                'is_rank_calculated' => 1,
                'passing_marks' => 200,
                'is_partial_marks' => 0,
                'questions' => array_merge($biologyQuestions, array_slice($physicsQuestions, 0, 20), array_slice($chemistryQuestions, 0, 20)),
                'created_at' => Carbon::now()->subDays(2),
            ],
        ];

        foreach ($exams as $examData) {
            // Remove questions array for now - will be handled separately
            unset($examData['questions']);
            
            $exam = Exam::create($examData);
        }

        $this->command->info('Created ' . count($exams) . ' comprehensive exams successfully!');
    }
}