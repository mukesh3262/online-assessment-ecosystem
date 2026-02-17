<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Exam;
use Illuminate\Support\Facades\Log;

class ExamStatusService
{
    /**
     * Update exam status based on current date and time
     */
    public function updateExamStatus(Exam $exam): string
    {
        $currentDateTime = now();
        $originalStatus = $exam->exam_status;
        
        // Determine the correct status based on dates
        if ($currentDateTime < $exam->start_date) {
            $exam->exam_status = Exam::EXAM_STATUS_SCHEDULED;
        } elseif ($currentDateTime >= $exam->start_date && $currentDateTime <= $exam->end_date) {
            $exam->exam_status = Exam::EXAM_STATUS_ACTIVE;
        } else {
            $exam->exam_status = Exam::EXAM_STATUS_COMPLETED;
        }
        
        if ($originalStatus !== $exam->exam_status) {
            $exam->save();
            Log::info("Exam ID {$exam->uuid} status updated from {$originalStatus} to {$exam->exam_status}");
        }
        
        return $exam->exam_status;
    }
    
    /**
     * Check if exam can be modified based on its current status
     */
    public function canModifyExam(Exam $exam): array
    {
        $currentDateTime = now();
        $errors = [];
        
        // Update status first to ensure it's current
        $this->updateExamStatus($exam);
        
        // Check if exam is currently active
        if ($exam->exam_status === Exam::EXAM_STATUS_ACTIVE) {
            $errors[] = 'Cannot modify exam while it is ongoing.';
        }
        
        // Check if exam is completed
        if ($exam->exam_status === Exam::EXAM_STATUS_COMPLETED) {
            $errors[] = 'Cannot modify exam that has already been completed.';
        }
        
        // Check if exam is too close to start time (within 1 hour)
        if ($exam->start_date->diffInMinutes($currentDateTime) <= 60 && $currentDateTime < $exam->start_date) {
            $errors[] = 'Cannot modify exam within 1 hour of start time.';
        }
        
        return [
            'canModify' => empty($errors),
            'errors' => $errors
        ];
    }
    
    /**
     * Validate date changes for exam
     */
    public function validateDateChange(string $newStartDate, string $newEndDate, ?Exam $exam = null): array
    {
        $errors = [];
        $currentDateTime = now();
        
        $startDate = \Carbon\Carbon::parse($newStartDate);
        $endDate = \Carbon\Carbon::parse($newEndDate);
        
        // If editing existing exam, check if it's currently active
        if ($exam) {
            $currentStatus = $this->updateExamStatus($exam);
            
            if ($currentStatus === Exam::EXAM_STATUS_ACTIVE) {
                // Allow extending end date for active exams
                if ($startDate->toString() !== $exam->start_date->toString()) {
                    $errors[] = 'Cannot change start date of an ongoing exam.';
                }
                
                if ($endDate < $currentDateTime) {
                    $errors[] = 'Cannot set end date in the past for an ongoing exam.';
                }
            }
        }
        
        // Check if new dates would make exam immediately active
        if ($startDate <= $currentDateTime && $endDate >= $currentDateTime) {
            if (!$exam || $exam->exam_status !== Exam::EXAM_STATUS_ACTIVE) {
                $warnings[] = 'Warning: These dates will make the exam immediately active.';
            }
        }
        
        return [
            'valid' => empty($errors),
            'errors' => $errors,
            'warnings' => $warnings ?? []
        ];
    }
}