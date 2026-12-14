<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BuySellImages extends Model
{
    protected $table = 'buy_sells_images';

    public function buySell()
    {
        return $this->belongsTo(BuySell::class);
    }
}
