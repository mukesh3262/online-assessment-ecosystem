<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class UserRequest extends FormRequest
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
            'first_name' => ['required', 'string', 'max:20'],
            'last_name' => ['required', 'string', 'max:20'],
            'email' => ['required', 'email', 'max:255', Rule::unique(User::class)->ignore($this->id, 'uuid')],
            'isd_code' => ['required', 'numeric'],
            'mobile' => ['required', 'numeric'],
            'assessment_class' => ['required', 'string', 'max:50'],
            'school_name' => ['required', 'string', 'max:255'],
            'profile_photo' => ['nullable', File::image()]
        ];
    }
}
