<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Job extends Model
{
    use HasFactory;

    protected $casts = [
        'expires_at' => 'datetime',
        'is_featured' => 'boolean',
        'views_count' => 'integer',
    ];

    protected $fillable = [
        'title',
        'image',
        'categories',
        'salary',
        'job_type',
        'contact_no',
        'address',
        'description',
    ];
    protected $table = 'abjobs';
}
