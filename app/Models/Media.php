<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = ['mime', 'data'];

    /** Saves an uploaded image inside the database (base64) so admin and customer share it. */
    public static function fromUpload(UploadedFile $file): self
    {
        return static::create([
            'mime' => $file->getMimeType() ?: 'image/jpeg',
            'data' => base64_encode(file_get_contents($file->getRealPath())),
        ]);
    }
}