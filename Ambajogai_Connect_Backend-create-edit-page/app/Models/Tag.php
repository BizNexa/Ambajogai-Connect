<?php

// namespace App\Models;

// use Illuminate\Database\Eloquent\Model;

// class Tag extends Model
// {
//     public function news(): \Illuminate\Database\Eloquent\Relations\BelongsToMany
//     {
//         return $this->belongsToMany(News::class, 'news_tag', 'tag_id', 'news_id');
//     }
// }

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tag extends Model
{
    protected $fillable = ['name'];

    public function news()
    {
        return $this->belongsToMany(News::class, 'news_tag', 'tag_id', 'news_id');
    }
}
