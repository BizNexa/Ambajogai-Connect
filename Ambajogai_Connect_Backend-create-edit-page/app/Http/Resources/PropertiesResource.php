<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PropertiesResource extends JsonResource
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
            'title' => $this->title,
            'full_location' => $this->full_location,
            'properties_type' => $this->properties_type,
            'city' => $this->city,
            'locality' => $this->locality,
            'price' => $this->price,
            'landmark' => $this->landmark,
            'contact_no' => $this->contact_no,
            'description' => $this->description,
            'image' => $this->propertyImage,
            'slug' => $this->slug,
            'status' => $this->status,
            'expires_at' => $this->expires_at,
            'views_count' => $this->views_count,
            'is_featured' => $this->is_featured,
        ];
    }
}
