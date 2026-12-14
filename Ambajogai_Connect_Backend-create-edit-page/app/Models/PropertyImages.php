<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PropertyImages extends Model
{
    protected $table= 'property_images';

    public function property()
    {
        return $this->belongsTo(Property::class);
    }
}
