<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class BrandController extends Controller
{
    public function index()
    {
        $brands = Brand::query()
            ->withCount('products')
            ->latest()
            ->get();

        return response()->json(['data' => $brands]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'logo_url' => ['nullable', 'url'],
        ]);

        $slug = Str::slug($validated['name']);

        if (Brand::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $brand = Brand::query()->create([
            'name' => $validated['name'],
            'slug' => $slug,
            'logo_url' => $validated['logo_url'] ?? null,
        ]);

        return response()->json(['data' => $brand], 201);
    }

    public function update(Request $request, Brand $brand)
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:60'],
            'logo_url' => ['nullable', 'url'],
        ]);

        if (isset($validated['name'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $brand->update($validated);

        return response()->json(['data' => $brand->fresh()->loadCount('products')]);
    }

    public function destroy(Brand $brand)
    {
        $brand->delete();

        return response()->json(['message' => 'Brand deleted successfully.']);
    }
}
