<?php

namespace App\Http\Requests\Api;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class JobUpdateRequest extends FormRequest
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
     * @return array<string, ValidationRule|array|string>
     */
    public function rules(): array
    {
        return [
            'job_type' => 'required|string',
            'category' => 'required',
            'job_designation' => 'required|string',
            'job_description' => 'required|string',
            'job_contact_no' => 'required|string',
            'job_address' => 'required|string',
            'salary' => 'required|string',
        ];
    }
}
