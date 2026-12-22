<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BuySell extends Model
{
    use HasFactory;

    protected $casts = [
        'expires_at' => 'datetime',
        'is_featured' => 'boolean',
        'views_count' => 'integer',
    ];

    protected $fillable = [
        'name',
        'image',
        'categories',
        'condition',
        'price',
        'city',
        'state',
        'contact_no',
        'description',
    ];

    public function buySellImages()
    {
        return $this->hasMany(BuySellImages::class, 'buy_sell_id', 'id');
    }
}
