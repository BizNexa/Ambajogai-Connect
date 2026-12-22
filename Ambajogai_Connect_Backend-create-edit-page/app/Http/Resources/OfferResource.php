<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OfferResource extends JsonResource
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
            'discount_name' => $this->discount_name,
            'item_name' => $this->item_name,
            'place_name' => $this->place_name,
            'slug' => $this->slug,
            'image' => $this->image,
            'description' => $this->description,
            'price' => $this->price,
            'address' => $this->address,
            'contact_no' => $this->contact_no,
            'offer_type' => $this->offer_type,
            'offer_status' => $this->offer_status,
            'discount' => $this->discount,
            'status' => $this->status,
            'expires_at' => $this->expires_at,
            'views_count' => $this->views_count,
            'is_featured' => $this->is_featured,
            'created_at' => $this->created_at,
        ];
    }
}
