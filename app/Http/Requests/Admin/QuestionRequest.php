<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Enum\QuestionTypeEnum;
use App\Rules\EditorRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class QuestionRequest extends FormRequest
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
        return [
            'question_type' => [
                Rule::requiredIf(!$this->id),
                Rule::in(QuestionTypeEnum::values())
            ],
            'tags' => [
                'required',
                'array',
                'min:1'
            ],
            'subject' => [
                'required'
            ],
            'chapter' => [
                'nullable'
            ],
            'sub_topic' => [
                'nullable'
            ],
            'complexity' => [
                'nullable'
            ],
            'question' => [
                'required',
                new EditorRule(required: true)
            ],
            'solution' => [
                'nullable',
                new EditorRule(required: false)
            ],
            'options' => [
                Rule::requiredIf($this->question_type === QuestionTypeEnum::valueByName('MCQ')['value']),
                'nullable',
                'array',
                'min:1'
            ],
            'options.*.id' => [
                'nullable',
            ],
            'options.*.value' => [
                'required',
                function ($attribute, $value, $fail) {
                    $index = explode('.', $attribute)[1]; // Get index
                    $isFile = request()->options[$index]['is_file'] ?? false;

                    if (!$this->id && $isFile && !($value instanceof \Illuminate\Http\UploadedFile)) {
                        $fail("The :attribute must be a valid file.");
                    }

                    if (!$isFile && !is_string($value)) {
                        $fail("The :attribute must be a string.");
                    }

                    if ($isFile && ($value instanceof \Illuminate\Http\UploadedFile)) {
                        $allowedExtensions = ['jpg', 'jpeg', 'png'];
                        $extension = $value->getClientOriginalExtension();

                        if (!in_array($extension, $allowedExtensions)) {
                            $fail("The :attribute must be a file of type: " . implode(', ', $allowedExtensions));
                        }
                    }
                }
            ],
            'options.*.is_correct' => [
                'required',
                'boolean'
            ],
            'options.*.is_file' => [
                // 'required',
                // 'boolean'
            ],
            'answer' => [
                Rule::requiredIf($this->question_type === QuestionTypeEnum::valueByName('BLANKS')['value']),
                'nullable',
            ],
            'answer.id' => [
                'nullable',
            ],
            'answer.correct_answer' => [
                Rule::requiredIf($this->question_type === QuestionTypeEnum::valueByName('BLANKS')['value']),
                'string',
            ],
            'answer.alternative_answer' => [
                'nullable',
                'string',
            ],
            'answer.case_sensitive' => [
                Rule::requiredIf($this->question_type === QuestionTypeEnum::valueByName('BLANKS')['value']),
                'boolean'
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
            'options.required' => 'Please add at least one option.',
        ];
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array
     */
    public function attributes()
    {
        return [
            'options.*.value' => 'option value',
            'options.*.marks' => 'option marks',
            'options.*.is_correct' => 'option correct choice',
            // 'options.*.is_file' => 'option value',
            'answer.correct_answer' => 'correct answer',
            'answer.alternative_answer' => 'alternative answer',
        ];
    }
}
