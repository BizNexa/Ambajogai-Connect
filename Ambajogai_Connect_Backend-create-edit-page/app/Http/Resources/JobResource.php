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
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'image' => $this->image,
            'job_type' => $this->job_type,
            'category' => $this->category,
            'job_designation' => $this->job_designation,
            'slug' => $this->slug,
            'job_description' => $this->job_description,
            'job_contact_no' => $this->job_contact_no,
            'job_address' => $this->job_address,
            'salary' => $this->salary,
            'status' => $this->status,
            'expires_at' => $this->expires_at,
            'views_count' => $this->views_count,
            'is_featured' => $this->is_featured,
            'created_at' => $this->created_at,
        ];
    }
}
