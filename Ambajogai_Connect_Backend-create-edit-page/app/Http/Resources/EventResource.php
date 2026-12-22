<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
//        return parent::toArray($request);

        return [
            "id" => $this->id,
            "type" => $this->type,
            "user_id" => $this->user_id ,
            "title" => $this->title,
            "slug" => $this->slug,
            "description" => $this->description,
            "date" => date('d-m-Y', strtotime($this->event_date)),
            "time" => date('H:i', strtotime($this->event_time)),
            "city" => $this->city,
            "image" => $this->image,
            "link" => $this->link,
            "status" => $this->status,
            "expires_at" => $this->expires_at,
            "views_count" => $this->views_count,
            "is_featured" => $this->is_featured,
        ];
    }
}
