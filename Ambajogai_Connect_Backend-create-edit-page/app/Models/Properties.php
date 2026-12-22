<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Properties extends Model
{
    protected $casts = [
        'expires_at' => 'datetime',
        'is_featured' => 'boolean',
        'views_count' => 'integer',
    ];

    public function propertyImage()
    {
            return $this->hasMany(PropertyImages::class, 'property_id', 'id');
    }
}
