<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Services\CsvValidatorService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;
use Illuminate\Validation\Validator;

class QuestionUploadRequest extends FormRequest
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
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'attachment' => [
                'required',
                'file',
                'max:10240', // 10MB max
                File::types(['csv', 'txt'])
                    ->extensions(['csv', 'txt'])
            ]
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
            'name' => 'upload name',
            'attachment' => 'CSV file',
        ];
    }

    /**
     * Get custom error messages for validator errors.
     *
     * @return array
     */
    public function messages()
    {
        return [
            'name.required' => 'Please provide a name for this upload to help identify it later.',
            'attachment.required' => 'Please select a CSV file to upload. You must choose a file before submitting.',
            'attachment.mimes' => 'Invalid file format. Please upload a CSV file (.csv format only). Excel files (.xlsx) are not supported - please save as CSV first.',
            'attachment.max' => 'File is too large. Please ensure your CSV file is smaller than :max KB (about 10MB).',
        ];
    }

    /**
     * Configure the validator instance with additional validation.
     *
     * @param  \Illuminate\Validation\Validator  $validator
     * @return void
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function ($validator) {
            if ($this->hasFile('attachment')) {
                $file = $this->file('attachment');
                
                // Validate CSV structure
                $csvValidator = new CsvValidatorService();
                $validationResult = $csvValidator->validateCsvFile($file);
                
                if (!$validationResult['is_valid']) {
                    // Add first error to validator
                    if (!empty($validationResult['errors'])) {
                        $firstError = $validationResult['errors'][0];
                        $validator->errors()->add(
                            'attachment',
                            $firstError['message'] ?? 'CSV file validation failed'
                        );
                    }
                }
            }
        });
    }
}
