<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

class OfferStoreRequest extends FormRequest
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
            'discount_name' => 'required',
            'item_name' => 'required',
            'place_name' => 'required',
            'description' => 'required',
            'price' => 'required',
            'address' => 'required',
            'contact_no' => 'required',
            'offer_status' => 'required',
            'discount' => 'required',
            'image' => 'required',
        ];
    }
}
