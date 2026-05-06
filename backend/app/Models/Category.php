<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'slug', 'description', 'icon', 'color', 'is_active', 'sort_order', 'user_id'
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }


    public function questions()
    {
        return $this->hasMany(Question::class);
    }
}
