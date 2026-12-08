<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    protected $table = 'services';

    protected $fillable = [
        'slug', 'name', 'short_name', 'description', 'price',
        'active', 'featured', 'sort_order', 'image_id',
    ];

    protected $casts = [
        'active' => 'boolean',
        'featured' => 'boolean',
    ];

    /** Active services in the shape the customer website expects. */
    public static function publicList(): array
    {
        return static::where('active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (self $s) => [
                'id' => $s->slug,
                'name' => $s->name,
                'short' => $s->short_name ?: $s->name,
                'desc' => $s->description ?? '',
                'price' => $s->price,
                'featured' => $s->featured,
                'image' => $s->image_id ? '/media/'.$s->image_id : null,
            ])
            ->all();
    }
}