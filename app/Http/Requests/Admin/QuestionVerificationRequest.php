<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Models\Question;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class QuestionVerificationRequest extends FormRequest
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
            'status' => [
                'required',
                'in:' . implode(',', [Question::STATUS_APPROVED, Question::STATUS_REJECTED])
            ],
            'rejection_reason' => [
                Rule::requiredIf($this->status === Question::STATUS_REJECTED),
                'nullable',
                'string',
                'min:5',
            ],
        ];
    }
}
