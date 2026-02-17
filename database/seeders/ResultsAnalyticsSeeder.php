<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Exam;
use App\Models\ExamAttendee;
use App\Models\ExamAttemptAnswer;
use App\Models\Question;
use App\Models\QuestionOption;
use Carbon\Carbon;
use Illuminate\Support\Str;

class ResultsAnalyticsSeeder extends Seeder
{
    /**
     * Seed the database with comprehensive results data for analytics.
     */
    public function run(): void
    {
        $this->command->info('🌱 Seeding Results & Analytics Data...');

        // Get existing data
        $users = User::where('email', '!=', 'admin@example.com')->take(20)->get();
        $exams = Exam::all();
        $questions = Question::with('options')->get();

        if ($users->isEmpty()) {
            $this->command->warn('⚠️  No users found. Creating sample users first...');
            $this->createSampleUsers();
            $users = User::where('email', '!=', 'admin@example.com')->take(20)->get();
        }

        if ($exams->isEmpty()) {
            $this->command->warn('⚠️  No exams found. Please create exams first.');
            return;
        }

        if ($questions->isEmpty()) {
            $this->command->warn('⚠️  No questions found. Please create questions first.');
            return;
        }

        $this->command->info("Found {$users->count()} users, {$exams->count()} exams, {$questions->count()} questions");

        // Clear existing exam attendees and answers for fresh data
        \DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        ExamAttemptAnswer::truncate();
        ExamAttendee::truncate();
        \DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $this->command->info('🗑️  Cleared existing results data');

        // Generate historical data (last 90 days)
        $startDate = Carbon::now()->subDays(90);
        $endDate = Carbon::now();

        $totalAttempts = 0;
        $totalAnswers = 0;

        // Create exam attempts for different time periods
        for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
            // Skip some days randomly to create realistic patterns
            if (rand(1, 10) <= 3) continue;

            // More attempts on weekends and evenings
            $isWeekend = $date->isWeekend();
            $dailyAttempts = $isWeekend ? rand(5, 15) : rand(2, 8);

            for ($i = 0; $i < $dailyAttempts; $i++) {
                $user = $users->random();
                $exam = $exams->random();
                $examQuestions = $questions->take(min($questions->count(), rand(10, 25)));

                // Create realistic performance variations
                $userPerformanceLevel = $this->getUserPerformanceLevel($user->id);
                
                $attendee = $this->createExamAttendee($user, $exam, $date, $userPerformanceLevel);
                $totalAttempts++;

                // Create answers for this attempt
                $answersCreated = $this->createExamAnswers($attendee, $examQuestions, $userPerformanceLevel);
                $totalAnswers += $answersCreated;

                // Calculate and update scores
                $this->calculateAndUpdateScores($attendee);
            }
        }

        // Update ranks for all attendees
        $this->calculateRanks();

        $this->command->info("✅ Created {$totalAttempts} exam attempts with {$totalAnswers} answers");
        $this->command->info('🏆 Calculated ranks and percentages');
    }

    private function createSampleUsers()
    {
        $names = [
            'Priya Sharma', 'Rahul Kumar', 'Anita Singh', 'Vikram Patel',
            'Neha Gupta', 'Amit Verma', 'Sunita Reddy', 'Rajesh Jain',
            'Kavitha Iyer', 'Arjun Shah', 'Divya Agarwal', 'Suresh Nair',
            'Pooja Mehta', 'Kiran Kumar', 'Ritu Bansal', 'Manoj Tiwari',
            'Deepika Rao', 'Ashok Mishra', 'Meera Joshi', 'Sanjay Yadav'
        ];

        foreach ($names as $name) {
            $email = strtolower(str_replace(' ', '.', $name)) . '@student.test';
            
            User::create([
                'uuid' => Str::uuid(),
                'name' => $name,
                'email' => $email,
                'email_verified_at' => now(),
                'password' => bcrypt('password'),
                'phone' => '98' . str_pad(rand(10000000, 99999999), 8, '0', STR_PAD_LEFT),
                'created_at' => Carbon::now()->subDays(rand(30, 365)),
            ]);
        }
    }

    private function getUserPerformanceLevel($userId)
    {
        // Create consistent performance levels for users
        $levels = ['excellent', 'good', 'average', 'below_average', 'poor'];
        $hash = crc32($userId);
        return $levels[abs($hash) % count($levels)];
    }

    private function createExamAttendee($user, $exam, $date, $performanceLevel)
    {
        // Set time variation based on date
        $hour = $date->isWeekend() ? rand(10, 20) : rand(18, 22);
        $examTime = $date->copy()->setHour($hour)->setMinute(rand(0, 59));

        // Duration variation based on performance level
        $baseDuration = 7200; // 2 hours in seconds
        $durationMultiplier = match($performanceLevel) {
            'excellent' => rand(70, 90) / 100,
            'good' => rand(80, 100) / 100,
            'average' => rand(85, 110) / 100,
            'below_average' => rand(95, 120) / 100,
            'poor' => rand(110, 140) / 100,
        };

        return ExamAttendee::create([
            'uuid' => Str::uuid(),
            'exam_id' => $exam->id,
            'user_id' => $user->id,
            'questions' => 0, // Will be updated
            'attempted' => 0, // Will be updated
            'answered' => 0, // Will be updated
            'not_answered' => 0, // Will be updated
            'marked_for_review' => 0, // Will be updated
            'correct_answers' => 0, // Will be updated
            'incorrect_answers' => 0, // Will be updated
            'positive_marks' => 0.0, // Will be updated
            'negative_marks' => 0.0, // Will be updated
            'not_attempted_marks' => 0.0, // Will be updated
            'rank' => null, // Will be calculated later
            'score' => 0.0, // Will be updated
            'total_score' => 0.0, // Will be updated
            'percentage' => 0.0, // Will be updated
            'time_taken' => intval($baseDuration * $durationMultiplier),
            'tab_change_count' => rand(0, 15),
            'exam_submitted' => 1,
            'created_at' => $examTime,
            'updated_at' => $examTime,
        ]);
    }

    private function createExamAnswers($attendee, $questions, $performanceLevel)
    {
        $totalAnswers = 0;
        $correctAnswers = 0;
        $answeredQuestions = 0;
        $attemptedQuestions = 0;
        $markedForReview = 0;
        $positiveMarks = 0.0;
        $negativeMarks = 0.0;
        $notAttemptedMarks = 0.0;

        // Accuracy rates based on performance level
        $accuracyRate = match($performanceLevel) {
            'excellent' => rand(85, 95) / 100,
            'good' => rand(70, 85) / 100,
            'average' => rand(55, 70) / 100,
            'below_average' => rand(40, 55) / 100,
            'poor' => rand(25, 40) / 100,
        };

        // Attempt rates based on performance level
        $attemptRate = match($performanceLevel) {
            'excellent' => rand(95, 100) / 100,
            'good' => rand(85, 95) / 100,
            'average' => rand(75, 85) / 100,
            'below_average' => rand(65, 75) / 100,
            'poor' => rand(50, 65) / 100,
        };

        foreach ($questions as $question) {
            $isAttempted = (rand(1, 100) / 100) <= $attemptRate;
            $isAnswered = $isAttempted;
            $isCorrect = $isAnswered && ((rand(1, 100) / 100) <= $accuracyRate);
            $isMarkedForReview = rand(1, 100) <= 10; // 10% chance

            // Get question marks (default to 4 if not set)
            $questionMarks = 4.0;
            $negativeMarking = -1.0;

            $marksObtained = 0.0;
            if ($isAnswered) {
                $marksObtained = $isCorrect ? $questionMarks : $negativeMarking;
            }

            // Get correct answer and given answer
            $correctOption = $question->options->where('is_correct', true)->first();
            $givenOption = null;
            $correctAnswer = $correctOption ? $correctOption->id : null;

            if ($isAnswered && $question->options->isNotEmpty()) {
                if ($isCorrect) {
                    $givenOption = $correctOption;
                } else {
                    $incorrectOptions = $question->options->where('is_correct', false);
                    $givenOption = $incorrectOptions->isNotEmpty() ? $incorrectOptions->random() : null;
                }
            }

            // Time spent varies by performance level
            $baseTimePerQuestion = 120; // 2 minutes
            $timeMultiplier = match($performanceLevel) {
                'excellent' => rand(60, 90) / 100,
                'good' => rand(80, 110) / 100,
                'average' => rand(90, 130) / 100,
                'below_average' => rand(100, 150) / 100,
                'poor' => rand(120, 180) / 100,
            };
            $timeSpent = intval($baseTimePerQuestion * $timeMultiplier);

            ExamAttemptAnswer::create([
                'uuid' => Str::uuid(),
                'exam_attendee_id' => $attendee->id,
                'question_id' => $question->id,
                'given_option_id' => $givenOption ? $givenOption->id : null,
                'given_text_answer' => null,
                'is_attempted' => $isAttempted,
                'is_answered' => $isAnswered,
                'marked_for_review' => $isMarkedForReview,
                'is_correct' => $isCorrect,
                'correct_answer' => $correctAnswer,
                'marks_obtained' => $marksObtained,
                'time_spent' => $timeSpent,
                'answered_at' => $isAnswered ? $attendee->created_at->addSeconds(rand(60, $timeSpent)) : null,
                'created_at' => $attendee->created_at,
                'updated_at' => $attendee->created_at,
            ]);

            // Update counters
            $totalAnswers++;
            if ($isAttempted) $attemptedQuestions++;
            if ($isAnswered) $answeredQuestions++;
            if ($isCorrect) $correctAnswers++;
            if ($isMarkedForReview) $markedForReview++;
            
            if ($marksObtained > 0) {
                $positiveMarks += $marksObtained;
            } elseif ($marksObtained < 0) {
                $negativeMarks += abs($marksObtained);
            } else {
                $notAttemptedMarks += $questionMarks;
            }
        }

        // Update attendee with calculated values
        $totalPossibleMarks = $questions->count() * 4.0;
        $totalScore = $positiveMarks - $negativeMarks;
        $percentage = $totalPossibleMarks > 0 ? ($totalScore / $totalPossibleMarks) * 100 : 0;

        $attendee->update([
            'questions' => $questions->count(),
            'attempted' => $attemptedQuestions,
            'answered' => $answeredQuestions,
            'not_answered' => $questions->count() - $answeredQuestions,
            'marked_for_review' => $markedForReview,
            'correct_answers' => $correctAnswers,
            'incorrect_answers' => $answeredQuestions - $correctAnswers,
            'positive_marks' => $positiveMarks,
            'negative_marks' => $negativeMarks,
            'not_attempted_marks' => $notAttemptedMarks,
            'score' => $totalScore,
            'total_score' => $totalPossibleMarks,
            'percentage' => max(0, $percentage), // Ensure non-negative percentage
        ]);

        return $totalAnswers;
    }

    private function calculateAndUpdateScores($attendee)
    {
        // Scores are already calculated in createExamAnswers
        // This method is for any additional score calculations if needed
    }

    private function calculateRanks()
    {
        $this->command->info('🏆 Calculating ranks...');

        // Calculate ranks for each exam separately
        $exams = Exam::all();

        foreach ($exams as $exam) {
            $attendees = ExamAttendee::where('exam_id', $exam->id)
                ->orderBy('score', 'desc')
                ->orderBy('time_taken', 'asc') // Tie-breaker: less time is better
                ->get();

            $rank = 1;
            foreach ($attendees as $attendee) {
                $attendee->update(['rank' => $rank]);
                $rank++;
            }
        }

        // Calculate overall percentage rankings
        $allAttendees = ExamAttendee::orderBy('percentage', 'desc')->get();
        $totalAttendees = $allAttendees->count();

        foreach ($allAttendees as $index => $attendee) {
            $percentile = (($totalAttendees - $index) / $totalAttendees) * 100;
            // Store percentile in a custom field or use it for additional analytics
        }
    }
}