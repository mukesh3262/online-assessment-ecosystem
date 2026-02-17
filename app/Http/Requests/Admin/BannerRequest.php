<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Rules\EditorRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class BannerRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'target_location' => ['required', 'string', 'max:100'],
            'description' => ['required', new EditorRule(required: true, minLength: 3)],
            'attachment' => [Rule::requiredIf(!$this->id), 'nullable', File::image(), 'max:10240']
        ];
    }

    public function messages()
    {
        return [
            'attachment.max' => 'The attachment must not be greater than 10MB.',
        ];
    }
}
