<?php

namespace App\Enum;

enum ExamFieldEnum: string
{
    case NAME = ['value' => 'name', 'label' => 'Exam Name'];
    case START_DATE = ['value' => 'start_date', 'label' => 'Exam Start Date & Time'];
    case END_DATE = ['value' => 'end_date', 'label' => 'Exam End Date & Time'];
    case DURATION = ['value' => 'duration', 'label' => 'Duration'];
    case TYPE = ['value' => 'type', 'label' => 'Exam Type'];
    case ASSESSMENT_CLASS = ['value' => 'assessment_class', 'label' => 'Assessment Class'];
    case ATTACHMENT = ['value' => 'attachment', 'label' => 'Image/Logo'];
    case OVERVIEW = ['value' => 'overview', 'label' => 'Exam Overview'];
    case INSTRUCTIONS = ['value' => 'instructions', 'label' => 'Exam Instructions'];
    case QUESTION_FORMAT = ['value' => 'question_format', 'label' => 'Question Format'];
    case EXAM_STATUS = ['value' => 'exam_status', 'label' => 'Exam Status'];
    case VERIFICATION_STATUS = ['value' => 'verification_status', 'label' => 'Verification Status'];
    case REJECTION_REASON = ['value' => 'rejection_reason', 'label' => 'Rejection Reason'];
    case POSITIVE_MARKS = ['value' => 'positive_marks', 'label' => 'Correct Answer Marks'];
    case NEGATIVE_MARKS = ['value' => 'negative_marks', 'label' => 'Incorrect Answer Marks'];
    case PASSING_MARKS = ['value' => 'passing_marks', 'label' => 'Passing Marks'];
    case NOT_ATTEMPTED_MARKS = ['value' => 'not_attempted_marks', 'label' => 'Not Attempted Marks'];
    case IS_MARKING_BY_EXAM = ['value' => 'is_marking_by_exam', 'label' => 'Marking By Exam'];
    case QUESTIONS = ['value' => 'questions', 'label' => 'Questions'];
    case EXAM_TAKER = ['value' => 'exam_taker', 'label' => 'Exam Taker'];

    public static function toArray(): array
    {
        return collect(self::cases())->map(fn($case) => [
            'label' => @$case->value['label'] ?? $case->name,
            'value' => @$case->value['value'] ?? $case->value
        ])->toArray();
    }

    public static function getValue($value): array|null
    {
        return collect(self::toArray())->where('value', $value)->first();
    }
}
