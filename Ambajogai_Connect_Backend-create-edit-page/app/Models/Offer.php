<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Offer extends Model
{
    protected $casts = [
        'expires_at' => 'datetime',
        'is_featured' => 'boolean',
        'views_count' => 'integer',
    ];

    protected $fillable = [
        'discount_name',
        'item_name',
        'place_name',
        'slug',
        'image',
        'description',
        'price',
        'address',
        'contact_no',
        'offer_type',
        'offer_status',
        'discount',
    ];


    public function setSlugAttribute($value): void
    {
        // If a value is provided for the slug, use it directly.
        // Otherwise, generate the slug from the 'title' attribute.
        $this->attributes['slug'] = $value ? Str::slug($value) : Str::slug($this->name);
    }
}
