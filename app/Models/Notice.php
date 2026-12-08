<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notice extends Model
{
    protected $table = 'notices';

    protected $fillable = ['user_id', 'booking_id', 'title', 'message', 'read_at'];

    protected $casts = [
        'read_at' => 'datetime',
    ];
}