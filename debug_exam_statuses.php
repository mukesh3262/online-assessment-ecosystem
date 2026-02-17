<?php

/**
 * Debug script to check exam statuses and past exam visibility
 * Run with: php debug_exam_statuses.php
 */

require_once __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(\Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use App\Models\Exam;
use App\Models\ExamAttendee;
use App\Models\User;
use Carbon\Carbon;

echo "=== EXAM STATUS DEBUG REPORT ===\n";
echo "Generated at: " . now() . "\n\n";

// Check all exams and their statuses
$allExams = Exam::with(['examAttendees.user'])
    ->where('verification_status', 'approved')
    ->orderBy('end_date', 'desc')
    ->get();

echo "Total approved exams: " . $allExams->count() . "\n\n";

$statusCounts = [
    'scheduled' => 0,
    'active' => 0,  
    'completed' => 0
];

$pastExamsWithWrongStatus = [];
$ongoingExamsWithWrongStatus = [];
$currentTime = now();

foreach ($allExams as $exam) {
    $statusCounts[$exam->exam_status]++;
    
    // Check if this exam should be completed but isn't
    if ($exam->end_date < $currentTime && $exam->exam_status !== 'completed') {
        $pastExamsWithWrongStatus[] = [
            'name' => $exam->name,
            'code' => $exam->code,
            'start_date' => $exam->start_date,
            'end_date' => $exam->end_date,
            'current_status' => $exam->exam_status,
            'should_be' => 'completed',
            'students_count' => $exam->examAttendees->count(),
            'submitted_count' => $exam->examAttendees->where('exam_submitted', 1)->count()
        ];
    }
    
    // Check if this exam should be active but isn't
    if ($exam->start_date <= $currentTime && 
        $exam->end_date >= $currentTime && 
        $exam->exam_status !== 'active') {
        $ongoingExamsWithWrongStatus[] = [
            'name' => $exam->name,
            'code' => $exam->code,
            'start_date' => $exam->start_date,
            'end_date' => $exam->end_date,
            'current_status' => $exam->exam_status,
            'should_be' => 'active',
            'students_count' => $exam->examAttendees->count(),
            'submitted_count' => $exam->examAttendees->where('exam_submitted', 1)->count()
        ];
    }
}

echo "STATUS BREAKDOWN:\n";
foreach ($statusCounts as $status => $count) {
    echo "- {$status}: {$count}\n";
}

echo "\n=== PAST EXAMS WITH WRONG STATUS ===\n";
if (empty($pastExamsWithWrongStatus)) {
    echo "✅ All past exams have correct status!\n";
} else {
    echo "❌ Found " . count($pastExamsWithWrongStatus) . " past exam(s) with incorrect status:\n\n";
    
    foreach ($pastExamsWithWrongStatus as $exam) {
        echo "Exam: {$exam['name']} ({$exam['code']})\n";
        echo "  Start Date: {$exam['start_date']}\n";
        echo "  End Date: {$exam['end_date']}\n";  
        echo "  Current Status: {$exam['current_status']} (should be: {$exam['should_be']})\n";
        echo "  Students: {$exam['students_count']} enrolled, {$exam['submitted_count']} submitted\n\n";
    }
}

echo "\n=== ONGOING EXAMS WITH WRONG STATUS ===\n";
if (empty($ongoingExamsWithWrongStatus)) {
    echo "✅ All ongoing exams have correct status!\n";
} else {
    echo "❌ Found " . count($ongoingExamsWithWrongStatus) . " ongoing exam(s) with incorrect status:\n\n";
    
    foreach ($ongoingExamsWithWrongStatus as $exam) {
        echo "Exam: {$exam['name']} ({$exam['code']})\n";
        echo "  Start Date: {$exam['start_date']}\n";
        echo "  End Date: {$exam['end_date']}\n";  
        echo "  Current Status: {$exam['current_status']} (should be: {$exam['should_be']})\n";
        echo "  Students: {$exam['students_count']} enrolled, {$exam['submitted_count']} submitted\n\n";
    }
}

// Test with a specific user to see their past exams
$sampleUser = User::whereHas('examAttendees')->first();

if ($sampleUser) {
    echo "=== SAMPLE USER PAST EXAMS TEST ===\n";
    echo "Testing with user: {$sampleUser->name} (ID: {$sampleUser->id})\n\n";
    
    $userPastExams = Exam::with('examAttendees')
        ->whereHas('examAttendees', function ($query) use ($sampleUser) {
            $query->where('user_id', $sampleUser->id);
        })
        ->where('verification_status', 'approved')
        ->where('exam_status', 'completed')  // This is what the past exam filter looks for
        ->get();
        
    echo "User's past exams (status=completed): " . $userPastExams->count() . "\n";
    
    $userAllPastExams = Exam::with('examAttendees')
        ->whereHas('examAttendees', function ($query) use ($sampleUser) {
            $query->where('user_id', $sampleUser->id);
        })
        ->where('verification_status', 'approved')
        ->where('end_date', '<', $currentTime)  // Actually past exams by time
        ->get();
        
    echo "User's actual past exams (by end_date): " . $userAllPastExams->count() . "\n";
    
    // Check ongoing exams
    $userOngoingExams = Exam::with('examAttendees')
        ->whereHas('examAttendees', function ($query) use ($sampleUser) {
            $query->where('user_id', $sampleUser->id);
        })
        ->where('verification_status', 'approved')
        ->where('exam_status', 'active')  // This is what the ongoing exam filter looks for
        ->get();
        
    echo "User's ongoing exams (status=active): " . $userOngoingExams->count() . "\n";
    
    $userAllOngoingExams = Exam::with('examAttendees')
        ->whereHas('examAttendees', function ($query) use ($sampleUser) {
            $query->where('user_id', $sampleUser->id);
        })
        ->where('verification_status', 'approved')
        ->where('start_date', '<=', $currentTime)
        ->where('end_date', '>=', $currentTime)  // Actually ongoing exams by time
        ->get();
        
    echo "User's actual ongoing exams (by time): " . $userAllOngoingExams->count() . "\n";
    
    if ($userAllPastExams->count() > $userPastExams->count()) {
        echo "❌ ISSUE FOUND: User has past exams but they're not showing in 'past' section\n";
        echo "This confirms the bug - past exams have wrong status!\n";
    }
    
    if ($userAllOngoingExams->count() > $userOngoingExams->count()) {
        echo "❌ ISSUE FOUND: User has ongoing exams but they're not showing in 'ongoing' section\n";
        echo "This confirms the bug - ongoing exams have wrong status!\n";
    }
}

echo "\n=== RECOMMENDATIONS ===\n";
if (!empty($pastExamsWithWrongStatus) || !empty($ongoingExamsWithWrongStatus)) {
    echo "ISSUES FOUND! Follow these steps:\n";
    echo "1. Run: php artisan command:fix-past-exam-statuses\n";
    echo "2. Set up cron job: * * * * * php artisan schedule:run\n";
    echo "3. Check both past and ongoing exams pages after fixing\n";
    echo "4. Verify cron is running: tail -f storage/logs/laravel.log | grep -i exam\n";
} else {
    echo "✅ All exam statuses look correct!\n";
    echo "If exams still not showing properly, check:\n";
    echo "1. User permissions and exam attendee assignments\n";
    echo "2. Frontend filtering logic\n";
    echo "3. Exam verification status (must be 'approved')\n";
    echo "4. Browser cache issues\n";
}

echo "\n=== DEBUG COMPLETE ===\n";