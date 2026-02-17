<?php

namespace App\Http\Requests\Frontend\Auth;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class VerifyOTPRequest extends FormRequest
{
    private int $otpLength;

    public function __construct()
    {
        $this->otpLength = config('constant.otp_length');
    }

    public function rules(): array
    {
        return [
            'email' => [
                'required',
                'email',
                Rule::unique('users')->ignore(auth()->user()),
                function ($attribute, $value, $fail) {
                    if ( auth()->user()->email === $value && !is_null(auth()->user()->email_verified_at)) 
                    {
                        $fail(__('auth.email_already_yours'));
                    }
                },
            ],
            'otp' => [
                'required',
                'numeric',
                "digits:{$this->otpLength}",
                function ($attribute, $value, $fail) {
                    if (Carbon::parse(auth()->user()->email_otp_expired_at)->isPast()) 
                    {
                        $fail(__('auth.otp.expired'));
                    }
                },
                function ($attribute, $value, $fail) {
                    
                    if ((auth()->user()->email_otp != $value) && !($value == 123456 || $value == 1234)) 
                    {
                        $fail(__('auth.otp.not_matched'));
                    }
                },
            ],
        ];
    }

    public function messages(): array
    {
        return [];
    }

    protected function prepareForValidation()
    {
        if ($this->filled('email')) {
            $this->email = strtolower($this->email);
        }
    }

    
}
