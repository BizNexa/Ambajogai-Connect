<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class News extends Model
{
    protected $fillable = ['title','slug','content','media_type', 'media_file', 'media_url', 'approved_at'];
    protected $casts = [
        'expires_at' => 'datetime',
        'is_featured' => 'boolean',
        'views_count' => 'integer',
    ];

    public function setSlugAttribute($value): void
    {
        // If a value is provided for the slug, use it directly.
        // Otherwise, generate the slug from the 'title' attribute.
        $this->attributes['slug'] = $value ? Str::slug($value) : Str::slug($this->title);
    }

    // public function category(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    // {
    //     return $this->belongsTo(Category::class);
    // }

    // public function tags(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
    // {
    //     return $this->belongsToMany(Tag::class, 'news_tag', 'news_id', 'tag_id');
    // }

}
