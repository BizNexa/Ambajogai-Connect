<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Properties extends Model
{


    public function propertyImage()
    {
            return $this->hasMany(PropertyImages::class, 'property_id', 'id');
    }
}
