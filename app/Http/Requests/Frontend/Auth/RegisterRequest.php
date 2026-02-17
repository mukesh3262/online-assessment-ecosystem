<?php

namespace App\Http\Requests\Frontend\Auth;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Response as FacadesResponse;
use Symfony\Component\HttpFoundation\Response as SymfonyResponse;
use App\Rules\BlacklistedDomain;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Rules;

class RegisterRequest extends FormRequest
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
            'first_name' => [
                'required',
                'string',
                'min:3',
                'max:30',
            ],
            'last_name' => [
                'required',
                'string',
                'min:3',
                'max:30',
            ],
            'isd_code' => [
                'required',
                'string'
            ],
            'mobile' => [
                'required',
                'string',
                'unique:users',
                'digits_between:9,15'
            ],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email'),
                function ($attribute, $value, $fail) {
                    if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
                        $fail('The email must have a valid domain extension.');
                    }
                },
                // new BlacklistedDomain,
            ],
            'password' => [
                'required',
                Rules\Password::defaults(),
            ],
            'password_confirmation' => [
                'required',
                'same:password'
            ],
        ];
    }
}
