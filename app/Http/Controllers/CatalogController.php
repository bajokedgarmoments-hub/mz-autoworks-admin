<?php

namespace App\Http\Controllers;

use App\Models\GalleryPhoto;
use App\Models\Media;
use App\Models\Service;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public const CATEGORIES = ['PPF', 'Undercoating', 'Ceramic Coating', 'PMS', 'Paint Correction', 'Premium Carwash'];

    /* ---------------- Services ---------------- */

    public function services(): Response
    {
        $items = Service::orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Service $s) => [
                'id' => $s->id,
                'name' => $s->name,
                'description' => $s->description ?? '',
                'price' => $s->price,
                'active' => $s->active,
                'image' => $s->image_id ? '/media/'.$s->image_id : null,
            ])
            ->all();

        return Inertia::render('Services', ['items' => $items]);
    }

    public function saveService(Request $request, ?int $id = null): RedirectResponse
    {
        $service = $id ? Service::findOrFail($id) : new Service();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:150', Rule::unique('services', 'name')->ignore($id)],
            'description' => ['nullable', 'string', 'max:1000'],
            'price' => ['required', 'string', 'max:120'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'name.required' => 'Service name is required.',
            'name.unique' => 'A service with this name already exists.',
            'price.required' => 'Price label is required.',
            'image.image' => 'The file must be an image.',
            'image.mimes' => 'Use a JPG, PNG or WEBP image.',
            'image.max' => 'The image is too large (max 2 MB).',
        ]);

        $name = trim($data['name']);

        $service->name = $name;
        $service->short_name = trim(Str::before($name, ' ('));
        $service->description = $data['description'] ?? null;
        $service->price = trim($data['price']);
        $service->active = $request->boolean('active');

        if (! $service->exists) {
            $service->slug = $this->uniqueSlug($name);
            $service->sort_order = ((int) Service::max('sort_order')) + 1;
        }

        $oldImage = $service->image_id;

        if ($request->hasFile('image')) {
            $service->image_id = Media::fromUpload($request->file('image'))->id;
        }

        $service->save();

        if ($request->hasFile('image') && $oldImage) {
            Media::whereKey($oldImage)->delete();
        }

        return back()->with('success', $id ? 'Service updated.' : 'Service added.');
    }

    public function deleteService(int $id): RedirectResponse
    {
        $service = Service::findOrFail($id);
        $imageId = $service->image_id;

        // Old bookings keep the service name, so history is not lost.
        $service->delete();

        if ($imageId) {
            Media::whereKey($imageId)->delete();
        }

        return back()->with('success', 'Service deleted.');
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name) ?: 'service';
        $slug = $base;
        $i = 2;

        while (Service::where('slug', $slug)->exists()) {
            $slug = $base.'-'.$i++;
        }

        return $slug;
    }

    /* ---------------- Gallery ---------------- */

    public function gallery(): Response
    {
        return Inertia::render('Gallery', ['items' => GalleryPhoto::publicList()]);
    }

    public function savePhoto(Request $request, ?int $id = null): RedirectResponse
    {
        $photo = $id ? GalleryPhoto::findOrFail($id) : new GalleryPhoto();

        $data = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'category' => ['required', Rule::in(self::CATEGORIES)],
            'image' => [$id ? 'nullable' : 'required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ], [
            'title.required' => 'Title is required.',
            'category.in' => 'Please choose a valid category.',
            'image.required' => 'Please choose an image.',
            'image.image' => 'The file must be an image.',
            'image.mimes' => 'Use a JPG, PNG or WEBP image.',
            'image.max' => 'The image is too large (max 2 MB).',
        ]);

        $photo->title = trim($data['title']);
        $photo->category = $data['category'];

        $oldImage = $photo->image_id;

        if ($request->hasFile('image')) {
            $photo->image_id = Media::fromUpload($request->file('image'))->id;
        }

        $photo->save();

        if ($request->hasFile('image') && $oldImage) {
            Media::whereKey($oldImage)->delete();
        }

        return back()->with('success', $id ? 'Photo updated.' : 'Photo uploaded.');
    }

    public function deletePhoto(int $id): RedirectResponse
    {
        $photo = GalleryPhoto::findOrFail($id);
        $imageId = $photo->image_id;

        $photo->delete();

        if ($imageId) {
            Media::whereKey($imageId)->delete();
        }

        return back()->with('success', 'Photo deleted.');
    }
}