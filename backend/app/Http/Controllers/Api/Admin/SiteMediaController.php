<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteMedia;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class SiteMediaController extends Controller
{
    public function index()
    {
        $items = SiteMedia::query()
            ->orderBy('section')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return JsonResource::collection($items);
    }

    public function updateMeta(Request $request, string $key)
    {
        $media = SiteMedia::query()->where('key', $key)->firstOrFail();

        $validated = $request->validate([
            'label' => ['sometimes', 'required', 'string', 'max:120'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'shop_category' => ['nullable', 'string', 'max:60'],
            'badge' => ['nullable', 'string', 'max:30'],
            'image_url' => ['nullable', 'url', 'max:2048'],
        ]);

        $media->update($validated);

        return response()->json([
            'data' => $media->fresh(),
            'message' => 'Details updated successfully.',
        ]);
    }

    public function update(Request $request, string $key)
    {
        $media = SiteMedia::query()->where('key', $key)->firstOrFail();

        $validated = $request->validate([
            'image' => ['required', 'image', 'max:5120'],
        ]);

        $file = $validated['image'];
        $extension = $file->getClientOriginalExtension() ?: 'jpg';
        $filename = Str::slug($key).'-'.time().'.'.$extension;

        $path = $file->storeAs('site-media', $filename, 'public');

        if ($media->image_url && str_contains($media->image_url, '/storage/site-media/')) {
            $oldPath = str_replace('/storage/', '', parse_url($media->image_url, PHP_URL_PATH) ?? '');
            if ($oldPath && Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }
        }

        $media->update([
            'image_url' => url(Storage::url($path)),
        ]);

        return response()->json([
            'data' => $media->fresh(),
            'message' => 'Image updated successfully.',
        ]);
    }
}
