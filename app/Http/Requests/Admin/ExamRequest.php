<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enum\ExamTypeEnum;
use App\Rules\EditorRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class ExamRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // dd($this->all(), ExamTypeEnum::values());
        return [
            'name' => [
                'required',
                'min:3',
            ],
            'exam_type' => [
                Rule::requiredIf(!$this->id),
                Rule::in(ExamTypeEnum::values())
            ],
            'start_date' => [
                'required',
                'date',
                'date_format:Y-m-d H:i:s',
                'after:now', // Always validate start_date is not in the past
                function ($attribute, $value, $fail) {
                    // Add 5-minute buffer to account for form submission time
                    $minTime = now()->addMinutes(5);
                    if (strtotime($value) < $minTime->timestamp) {
                        $fail('Exam start date and time must be at least 5 minutes from now to allow for proper scheduling and prevent immediate start conflicts.');
                    }
                },
            ],
            'end_date' => [
                'required',
                'date',
                'date_format:Y-m-d H:i:s',
                'after:start_date',
            ],
            'attachment' => [
                Rule::requiredIf(!$this->id), // Required for creation, optional for update
                'nullable', // Allow null for updates when no new file is uploaded
                Rule::when($this->hasFile('attachment'), File::image()) // Only validate as image if a file is uploaded
            ],
            'exam_questions' => [
                'required',
                'array',
                'min:1'
            ],

            'exam_questions_marks.*.id' => ['nullable'],
            'exam_questions_marks.*.positive_marks' => [Rule::requiredIf($this->input('is_marking_by_exam') == "0"), 'numeric', 'min:0'],
            'exam_questions_marks.*.negative_marks' => ['nullable', 'numeric', 'max:0'],
            'exam_questions_marks.*.not_attempted_marks' => ['nullable', 'numeric', 'max:0'],

            'exam_students' => [
                'required',
                'array',
                'min:1'
            ],
            'overview' => [
                'required',
                new EditorRule(required: true, minLength: 3)
            ],
            'instructions' => [
                'required',
                new EditorRule(required: true, minLength: 3)
            ],
            // 'question_format' => [
            //     'required',
            //     new EditorRule(required: true, minLength: 3)
            // ],

            'is_marking_by_exam' => [
                'required',
                Rule::in(['0', '1'])
            ],
            'is_partial_marks' => [
                'nullable',
            ],

            'positive_marks' => [
                Rule::requiredIf($this->input('is_marking_by_exam') == "1"),
                'min:0',
                'numeric',
            ],

            'negative_marks' => [
                'nullable',
                'max:0',
                'numeric',
            ],
            'not_attempted_marks' => [
                'numeric'
            ],

            'passing_marks' => [
                'required',
                'numeric',
                function ($attribute, $value, $fail) {
                    $totalPositiveMarks = $this->input('total_positive_marks'); // Retrieve the passed value
                    if ($value >= $totalPositiveMarks) {
                        $fail("Passing marks must be less than $totalPositiveMarks.");
                    }
                },
            ],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array
     */
    public function messages()
    {
        return [
            'attachment.required' => 'Exam image is required. Please upload an image for the exam.',
            'attachment.image' => 'The attachment must be a valid image file.',
            'start_date.after' => 'The exam start date must be a future date and time. Please select a time that is at least a few minutes from now.',
            'exam_questions.*' => 'Please select at least one question.',
            'exam_students.*' => 'Please select at least one student.',
            'passing_marks.required' => 'Passing marks are required.',
            'passing_marks.numeric' => 'Passing marks must be a valid number.',
            'exam_questions_marks.*.positive_marks.required' => 'The correct marks field is required.',
            'exam_questions_marks.*.positive_marks.numeric' => 'The correct marks must be a number.',
            'exam_questions_marks.*.positive_marks.min' => 'The correct marks must be greater than 0.',
            'exam_questions_marks.*.negative_marks.numeric' => 'The negative marks must be a number.',
            'exam_questions_marks.*.negative_marks.max' => 'The negative marks must be 0 or less (use 0 for no penalty).',
            'exam_questions_marks.*.not_attempted_marks.numeric' => 'The not attempted marks must be a number.',
            'exam_questions_marks.*.not_attempted_marks.max' => 'The not attempted marks must be 0 or less.',
        ];
    }
}
