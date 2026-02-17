<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'first_name' => [
                'required',
                'string',
                'min:3',
                'max:255',
            ],
            'last_name' => [
                'required',
                'string',
                'min:3',
                'max:50',
            ],
            'isd_code' => [
                'required',
                'string'
            ],
            'mobile' => [
                'required',
                'string',
                'unique:users,mobile,' . $this->user()->id,
                'digits_between:9,15'
            ],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique(User::class)->ignore($this->user()->id),
                // new BlacklistedDomain,
            ],
            'assessment_class' => [
                'required',
                'string',
            ],
            'school_name' => [
                'required',
                'string',
            ],
            'profile_photo' => [
                'nullable',
                'image',
                'mimes:jpeg,png,jpg',
                'max:2048',
            ],
        ];
    }
}
