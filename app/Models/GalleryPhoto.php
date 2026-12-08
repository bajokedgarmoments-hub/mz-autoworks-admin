<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GalleryPhoto extends Model
{
    protected $table = 'gallery_photos';

    protected $fillable = ['title', 'category', 'image_id'];

    public function payload(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'category' => $this->category,
            'image' => $this->image_id ? '/media/'.$this->image_id : null,
        ];
    }

    public static function publicList(): array
    {
        return static::orderByDesc('id')->get()->map(fn (self $p) => $p->payload())->all();
    }
}