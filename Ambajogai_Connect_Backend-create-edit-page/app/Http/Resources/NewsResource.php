<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Helpers\HelperFunctions;

class NewsResource extends JsonResource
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
                'slug' => $this->slug,
                'description' => $this->content,
                'media_type' => $this->media_type,
                'media_file' => $this->media_file,
                'media_link' => ($this->media_link != null) ? HelperFunctions::getYouTubeID($this->media_link) : null ,
                'approved_at' => $this->approved_at,
                'city' => $this->location,
                'is_published' => $this->is_published,
                'is_draft' => $this->is_draft,
                'view_count' => $this->view_count,
                'status' => $this->status,
                'expires_at' => $this->expires_at,
                'views_count' => $this->views_count,
                'is_featured' => $this->is_featured,
                'created_at' => date('d-m-Y',  strtotime($this->created_at))
        ];
    }
}
