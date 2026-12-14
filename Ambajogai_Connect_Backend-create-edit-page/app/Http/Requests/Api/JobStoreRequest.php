<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

class JobStoreRequest extends FormRequest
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
            'image' => 'required|string',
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
