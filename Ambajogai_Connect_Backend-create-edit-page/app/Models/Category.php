<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Category extends Model
{
    protected $fillable = ['name', 'slug'];
    protected $table = 'categories';

    public function setSlugAttribute($value): void
    {
        // If a value is provided for the slug, use it directly.
        // Otherwise, generate the slug from the 'name' attribute.
        $this->attributes['slug'] = $value ? Str::slug($value) : Str::slug($this->name);
    }

    public function news()
    {
        return $this->hasOne(News::class);
    }
}
