<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\ExamAttendee;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class ExamTimeController extends Controller
{
    /**
     * Get server-authoritative exam time status
     * Client can never manipulate this
     */
    public function getExamTimeStatus(Exam $exam): JsonResponse
    {
        try {
            // Log the request for debugging
            Log::info('Exam time status request', [
                'exam_id' => $exam->uuid ?? $exam->id,
                'user_id' => auth()->id(),
                'exam_exists' => !is_null($exam->id),
            ]);

            $currentTime = now('Asia/Kolkata');
            $startTime = $exam->start_date;
            $endTime = $exam->end_date;
            
            // Calculate remaining time in seconds (server-side only)
            $timeRemainingSeconds = $endTime->diffInSeconds($currentTime, false);
            
            // Determine exam state
            $examState = 'scheduled';
            if ($currentTime < $startTime) {
                $examState = 'not_started';
                $timeRemainingSeconds = $startTime->diffInSeconds($currentTime, false);
            } elseif ($currentTime >= $startTime && $currentTime <= $endTime) {
                $examState = 'active';
            } else {
                $examState = 'completed';
                $timeRemainingSeconds = 0;
            }
            
            // Check if user is enrolled
            $isEnrolled = auth()->check() ? 
                $exam->examAttendees()->where('user_id', auth()->id())->exists() : 
                false;
                
            // Check if already submitted
            $isSubmitted = false;
            if (auth()->check() && $isEnrolled) {
                $isSubmitted = $exam->examAttendees()
                    ->where('user_id', auth()->id())
                    ->value('exam_submitted') ?? false;
            }

            // Keep session alive during active exams
            if ($examState === 'active' && $isEnrolled && !$isSubmitted) {
                // Touch the session to prevent timeout during exam
                session()->put('last_exam_activity', $currentTime->timestamp);

                // Extend session lifetime if exam is longer than session timeout
                // Check if duration exists to avoid division errors
                if ($exam->duration) {
                    $examDurationMinutes = $exam->duration / 60; // duration is in seconds
                    $sessionLifetime = config('session.lifetime', 120);

                    if ($examDurationMinutes > $sessionLifetime) {
                        // Note: Dynamically changing config at runtime may not affect the current session
                        // This is kept for reference but may not be effective
                        config(['session.lifetime' => ceil($examDurationMinutes) + 30]); // Exam duration + 30 min buffer
                    }
                }
            }

            return response()->json([
                'success' => true,
                'server_time' => $currentTime->toISOString(),
                'exam_state' => $examState,
                'time_remaining_seconds' => max(0, $timeRemainingSeconds),
                'time_remaining_formatted' => $this->formatTimeRemaining($timeRemainingSeconds),
                'is_enrolled' => $isEnrolled,
                'is_submitted' => $isSubmitted,
                'exam_end_time' => $endTime->toISOString(),
                'warnings' => $this->getTimeWarnings($timeRemainingSeconds),
                'session_kept_alive' => $examState === 'active' && $isEnrolled && !$isSubmitted,
            ]);
            
        } catch (\Exception $e) {
            Log::error('Exam time status check failed', [
                'exam_id' => $exam->uuid,
                'user_id' => auth()->id(),
                'error' => $e->getMessage()
            ]);
            
            return response()->json([
                'success' => false,
                'error' => 'Unable to get exam time status'
            ], 500);
        }
    }
    
    /**
     * Force exam submission (only if exam is actually over)
     */
    public function forceSubmitIfExpired(Exam $exam): JsonResponse
    {
        $currentTime = now('Asia/Kolkata');
        
        // Only allow force submission if exam is actually past end time
        if ($currentTime <= $exam->end_date) {
            return response()->json([
                'success' => false,
                'message' => 'Exam is still active - cannot force submit'
            ], 400);
        }
        
        // Proceed with submission only if truly expired
        $attendee = $exam->examAttendees()
            ->where('user_id', auth()->id())
            ->first();
            
        if (!$attendee) {
            return response()->json([
                'success' => false, 
                'message' => 'User not enrolled in this exam'
            ], 403);
        }
        
        if ($attendee->exam_submitted) {
            return response()->json([
                'success' => false,
                'message' => 'Exam already submitted'
            ], 400);
        }
        
        // Mark as submitted with server timestamp
        $attendee->update([
            'exam_submitted' => true,
            'submitted_at' => $currentTime,
        ]);
        
        Log::info('Exam force-submitted due to expiration', [
            'exam_id' => $exam->uuid,
            'user_id' => auth()->id(),
            'submitted_at' => $currentTime->toISOString()
        ]);
        
        return response()->json([
            'success' => true,
            'message' => 'Exam submitted successfully'
        ]);
    }
    
    private function formatTimeRemaining(int $seconds): string
    {
        if ($seconds <= 0) {
            return '0m : 0s';
        }
        
        $hours = floor($seconds / 3600);
        $minutes = floor(($seconds % 3600) / 60);
        $secs = $seconds % 60;
        
        if ($hours > 0) {
            return sprintf('%dh : %dm : %ds', $hours, $minutes, $secs);
        }
        
        return sprintf('%dm : %ds', $minutes, $secs);
    }
    
    private function getTimeWarnings(int $timeRemainingSeconds): array
    {
        $warnings = [];
        
        if ($timeRemainingSeconds <= 600 && $timeRemainingSeconds > 0) { // 10 minutes
            $warnings[] = 'Only 10 minutes remaining!';
        }
        
        if ($timeRemainingSeconds <= 300 && $timeRemainingSeconds > 0) { // 5 minutes
            $warnings[] = 'Only 5 minutes remaining - please review your answers!';
        }
        
        return $warnings;
    }
}