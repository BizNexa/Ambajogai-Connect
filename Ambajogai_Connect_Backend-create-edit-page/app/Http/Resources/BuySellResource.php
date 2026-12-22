<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BuySellResource extends JsonResource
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
            'name' => $this->name,
            'description' => $this->description,
            'category' => $this->category,
            'condition' => $this->condition,
            'slug' => $this->slug,
            'price' => $this->price,
            'city' => $this->city,
            'state' => $this->state,
            'contact_no' => $this->contact_no,
            'created_at' => date('d-m-Y', strtotime($this->created_at)),
            'image' => $this->buySellImages,
            'status' => $this->status,
            'expires_at' => $this->expires_at,
            'views_count' => $this->views_count,
            'is_featured' => $this->is_featured,
        ];
    }
}
