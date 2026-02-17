<?php

namespace App\Http\Requests\Admin;

use App\Models\Exam;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ExamVerificationRequest extends FormRequest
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
            'verification_status' => [
                'required',
                'in:' . implode(',', [Exam::STATUS_APPROVED, Exam::STATUS_REJECTED])
            ],
            'rejection_reason' => [
                Rule::requiredIf($this->status === Exam::STATUS_REJECTED),
                'nullable',
                'string',
                'min:5',
            ],
        ];
    }
}
