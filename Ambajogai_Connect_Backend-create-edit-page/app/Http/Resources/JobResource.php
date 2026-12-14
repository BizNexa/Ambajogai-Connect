<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JobResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
//        return [
//            'image' => $this->image,
//            'job_type' => $this->job_type,
//            'category' => $this->category,
//            'job_designation' => $this->job_designation,
//            'job_description' => $this->job_description,
//            'job_contact_no' => $this->job_contact_no,
//            'job_address' => $this->job_address,
//            'salary' => $this->salary,
//            'created_at' => date('d-m-Y', strtotime($this->created_at)),
//            'id' => $this->id
//        ];
        return parent::toArray($request);
    }
}
