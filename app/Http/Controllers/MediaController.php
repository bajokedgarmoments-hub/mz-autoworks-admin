<?php

namespace App\Http\Controllers;

use App\Models\Media;

class MediaController extends Controller
{
    public function show(int $id)
    {
        $media = Media::findOrFail($id);

        return response(base64_decode($media->data), 200, [
            'Content-Type' => $media->mime,
            'Cache-Control' => 'public, max-age=604800',
        ]);
    }
}