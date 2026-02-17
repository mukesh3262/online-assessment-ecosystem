<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Exam;
use App\Models\User;
use App\Models\Question;
use App\Models\ExamAttendee;
use App\Models\ExamAttemptAnswer;
use Carbon\Carbon;
use Illuminate\Support\Str;

class MassiveStudentParticipationSeeder extends Seeder
{
    /**
     * Run the database seeds to create massive student participation data.
     */
    public function run(): void
    {
        $this->command->info('Creating massive student participation data...');
        
        // Clear existing data to start fresh
        $this->command->info('Clearing existing participation data...');
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        ExamAttemptAnswer::truncate();
        ExamAttendee::truncate();
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');
        
        // Get all data
        $exams = Exam::all();
        $users = User::all();
        $questions = Question::with(['options', 'subject'])->get();
        
        $this->command->info("Found {$exams->count()} exams, {$users->count()} users, {$questions->count()} questions");
        
        // Create participation based on exam status
        $completedExams = $exams->where('exam_status', 'completed');
        $activeExams = $exams->where('exam_status', 'active');
        $scheduledExams = $exams->where('exam_status', 'scheduled');
        
        $totalAttempts = 0;
        $totalAnswers = 0;
        
        // COMPLETED EXAMS - High participation (40-60% of students)
        foreach ($completedExams as $exam) {
            $participationRate = rand(40, 60) / 100;
            $participantCount = floor($users->count() * $participationRate);
            
            $this->command->info("Creating {$participantCount} participants for completed exam: {$exam->name}");
            
            // Select random participants
            $participants = $users->random($participantCount);
            
            foreach ($participants as $user) {
                $attemptData = $this->createExamAttempt($exam, $user, $questions);
                $totalAttempts++;
                $totalAnswers += $attemptData['answers_created'];
            }
        }
        
        // ACTIVE EXAMS - Moderate participation (20-35% of students)
        foreach ($activeExams as $exam) {
            $participationRate = rand(20, 35) / 100;
            $participantCount = floor($users->count() * $participationRate);
            
            $this->command->info("Creating {$participantCount} participants for active exam: {$exam->name}");
            
            $participants = $users->random($participantCount);
            
            foreach ($participants as $user) {
                $attemptData = $this->createExamAttempt($exam, $user, $questions);
                $totalAttempts++;
                $totalAnswers += $attemptData['answers_created'];
            }
        }
        
        // SCHEDULED EXAMS - Low participation (10-25% registrations, no attempts yet)
        foreach ($scheduledExams->take(10) as $exam) { // Only add registrations to first 10 scheduled exams
            $participationRate = rand(10, 25) / 100;
            $participantCount = floor($users->count() * $participationRate);
            
            $this->command->info("Creating {$participantCount} registrations for scheduled exam: {$exam->name}");
            
            $participants = $users->random($participantCount);
            
            foreach ($participants as $user) {
                // Only create attendee record, no answers for future exams
                ExamAttendee::create([
                    'uuid' => Str::uuid(),
                    'exam_id' => $exam->id,
                    'user_id' => $user->id,
                    'questions' => 0,
                    'attempted' => 0,
                    'answered' => 0,
                    'not_answered' => 0,
                    'marked_for_review' => 0,
                    'correct_answers' => 0,
                    'incorrect_answers' => 0,
                    'positive_marks' => 0,
                    'negative_marks' => 0,
                    'not_attempted_marks' => 0,
                    'rank' => null,
                    'score' => 0,
                    'total_score' => 0,
                    'percentage' => 0,
                    'time_taken' => null,
                    'tab_change_count' => 0,
                    'exam_submitted' => false,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $totalAttempts++;
            }
        }
        
        // Calculate rankings for completed and active exams
        $this->calculateRankings($completedExams->merge($activeExams));
        
        $this->command->info("Data generation complete!");
        $this->command->info("Total exam attempts: {$totalAttempts}");
        $this->command->info("Total answers: {$totalAnswers}");
    }
    
    private function createExamAttempt($exam, $user, $questions)
    {
        // Determine user performance level based on user ID (consistent performance)
        $userIdMod = $user->id % 10;
        if ($userIdMod <= 1) {
            $performanceLevel = 'high'; // Top 20%
        } elseif ($userIdMod <= 7) {
            $performanceLevel = 'average'; // 60% 
        } else {
            $performanceLevel = 'low'; // Bottom 20%
        }
        
        // Get questions for this exam type (limit to 25 for performance)
        $examQuestions = $this->getExamQuestions($exam, $questions)->take(25);
        $totalQuestions = $examQuestions->count();
        
        if ($totalQuestions == 0) {
            return ['answers_created' => 0];
        }
        
        // Performance-based parameters
        $params = $this->getPerformanceParameters($performanceLevel);
        
        // Calculate attempt statistics
        $attemptedCount = floor($totalQuestions * $params['attempt_rate']);
        $answeredCount = floor($attemptedCount * $params['answer_rate']);
        $correctCount = floor($answeredCount * $params['accuracy_rate']);
        $reviewedCount = floor($attemptedCount * $params['review_rate']);
        
        // Calculate marks
        $positiveMarks = $correctCount * ($exam->positive_marks ?? 4);
        $negativeMarks = ($answeredCount - $correctCount) * ($exam->negative_marks ?? 1);
        $notAttemptedMarks = ($totalQuestions - $attemptedCount) * ($exam->not_attempted_marks ?? 0);
        $totalScore = $positiveMarks - $negativeMarks + $notAttemptedMarks;
        $maxPossibleScore = $totalQuestions * ($exam->positive_marks ?? 4);
        $percentage = $maxPossibleScore > 0 ? round(($totalScore / $maxPossibleScore) * 100, 2) : 0;
        
        // Calculate realistic time taken (based on performance level)
        $avgTimePerQuestion = $params['avg_time_per_question']; // seconds
        $totalTimeTaken = $attemptedCount * $avgTimePerQuestion + rand(-600, 600); // Add variation
        $totalTimeTaken = max(300, min($totalTimeTaken, ($exam->duration ?? 180) * 60)); // Clamp to exam duration
        
        // Create exam attendee record
        $attendee = ExamAttendee::create([
            'uuid' => Str::uuid(),
            'exam_id' => $exam->id,
            'user_id' => $user->id,
            'questions' => $totalQuestions,
            'attempted' => $attemptedCount,
            'answered' => $answeredCount,
            'not_answered' => $totalQuestions - $answeredCount,
            'marked_for_review' => $reviewedCount,
            'correct_answers' => $correctCount,
            'incorrect_answers' => $answeredCount - $correctCount,
            'positive_marks' => $positiveMarks,
            'negative_marks' => $negativeMarks,
            'not_attempted_marks' => $notAttemptedMarks,
            'rank' => 0, // Will be calculated later
            'score' => $totalScore,
            'total_score' => $totalScore,
            'percentage' => $percentage,
            'time_taken' => $totalTimeTaken,
            'tab_change_count' => rand(0, $params['max_tab_changes']),
            'exam_submitted' => true,
            'created_at' => $this->getRealisticDate($exam),
            'updated_at' => now(),
        ]);
        
        // Batch create answers for better performance
        $answersData = [];
        $questionsAttempted = $examQuestions->random(min($attemptedCount, $examQuestions->count()));
        
        foreach ($questionsAttempted as $index => $question) {
            $isAnswered = $index < $answeredCount;
            $isCorrect = false;
            $givenOptionId = null;
            $marksObtained = 0;
            
            if ($isAnswered) {
                // Determine if answer is correct based on performance level
                $isCorrect = (rand(1, 100) / 100) <= $params['accuracy_rate'];
                
                if ($question->options && $question->options->count() > 0) {
                    if ($isCorrect) {
                        $givenOptionId = $question->options->where('is_correct', true)->first()?->id;
                    } else {
                        $givenOptionId = $question->options->where('is_correct', false)->random(1)->first()?->id;
                    }
                }
                
                if ($isCorrect) {
                    $marksObtained = $exam->positive_marks ?? 4;
                } else {
                    $marksObtained = -($exam->negative_marks ?? 1);
                }
            }
            
            $timeSpent = rand(
                floor($avgTimePerQuestion * 0.3), 
                floor($avgTimePerQuestion * 1.8)
            );
            
            $answersData[] = [
                'uuid' => Str::uuid(),
                'exam_attendee_id' => $attendee->id,
                'question_id' => $question->id,
                'given_option_id' => $givenOptionId,
                'given_text_answer' => null,
                'is_attempted' => true,
                'is_answered' => $isAnswered,
                'marked_for_review' => ($index < $reviewedCount) && rand(0, 1),
                'is_correct' => $isCorrect,
                'correct_answer' => $question->options?->where('is_correct', true)?->first()?->option_text ?? '',
                'marks_obtained' => $marksObtained,
                'time_spent' => $timeSpent,
                'answered_at' => $isAnswered ? $this->getRealisticDate($exam) : null,
                'created_at' => now(),
                'updated_at' => now(),
            ];
        }
        
        // Batch insert answers
        if (!empty($answersData)) {
            ExamAttemptAnswer::insert($answersData);
        }
        
        return ['answers_created' => count($answersData)];
    }
    
    private function getExamQuestions($exam, $questions)
    {
        // For JEE exams, include Physics, Chemistry, and Maths
        // For NEET exams, include Physics, Chemistry, and Biology
        if (stripos($exam->name, 'jee') !== false) {
            return $questions->whereIn('subject.name', ['Physics', 'Chemistry', 'Maths']);
        } elseif (stripos($exam->name, 'neet') !== false) {
            return $questions->whereIn('subject.name', ['Physics', 'Chemistry', 'Biology']);
        } else {
            // Generic exam - use all questions
            return $questions->take(50); // Limit to reasonable number
        }
    }
    
    private function getPerformanceParameters($level)
    {
        switch ($level) {
            case 'high':
                return [
                    'attempt_rate' => rand(92, 98) / 100,
                    'answer_rate' => rand(90, 95) / 100,
                    'accuracy_rate' => rand(75, 90) / 100,
                    'review_rate' => rand(15, 25) / 100,
                    'avg_time_per_question' => rand(90, 150), // seconds
                    'max_tab_changes' => 5,
                ];
            
            case 'average':
                return [
                    'attempt_rate' => rand(75, 90) / 100,
                    'answer_rate' => rand(80, 88) / 100,
                    'accuracy_rate' => rand(45, 70) / 100,
                    'review_rate' => rand(20, 35) / 100,
                    'avg_time_per_question' => rand(120, 200), // seconds
                    'max_tab_changes' => 15,
                ];
                
            case 'low':
                return [
                    'attempt_rate' => rand(50, 75) / 100,
                    'answer_rate' => rand(65, 80) / 100,
                    'accuracy_rate' => rand(20, 45) / 100,
                    'review_rate' => rand(10, 25) / 100,
                    'avg_time_per_question' => rand(60, 300), // seconds
                    'max_tab_changes' => 25,
                ];
                
            default:
                return [
                    'attempt_rate' => 0.8,
                    'answer_rate' => 0.85,
                    'accuracy_rate' => 0.6,
                    'review_rate' => 0.25,
                    'avg_time_per_question' => 150,
                    'max_tab_changes' => 15,
                ];
        }
    }
    
    private function getRealisticDate($exam)
    {
        // Generate dates within the exam window or slightly historical
        $examStart = Carbon::parse($exam->start_date);
        $examEnd = Carbon::parse($exam->end_date);
        
        if ($exam->exam_status === 'completed') {
            // For completed exams, use dates between start and end
            return Carbon::createFromTimestamp(
                rand($examStart->timestamp, $examEnd->timestamp)
            );
        } elseif ($exam->exam_status === 'active') {
            // For active exams, use recent dates
            return Carbon::createFromTimestamp(
                rand($examStart->timestamp, now()->timestamp)
            );
        } else {
            // For scheduled exams, use current time (registration)
            return now();
        }
    }
    
    private function calculateRankings($exams)
    {
        $this->command->info('Calculating rankings for all exams...');
        
        foreach ($exams as $exam) {
            $attendees = ExamAttendee::where('exam_id', $exam->id)
                ->where('exam_submitted', true)
                ->orderBy('total_score', 'desc')
                ->orderBy('time_taken', 'asc')
                ->get();
            
            $rank = 1;
            foreach ($attendees as $attendee) {
                $attendee->update(['rank' => $rank]);
                $rank++;
            }
            
            $this->command->info("Ranked {$attendees->count()} participants for exam: {$exam->name}");
        }
    }
}