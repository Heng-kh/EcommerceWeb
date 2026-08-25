<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::query()->latest()->get();

        return ProductResource::collection($products);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'price' => ['required', 'integer', 'min:1'],
            'sale_price' => ['nullable', 'integer', 'min:1'],
            'sale_end_date' => ['nullable', 'date'],
            'category' => ['required', 'string', 'max:60'],
            'image' => ['required', 'url'],
            'badge' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string'],
            'stock' => ['nullable', 'integer', 'min:0'],
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['url'],
            'is_featured' => ['nullable', 'boolean'],
            'slug' => ['nullable', 'string', 'max:120', 'unique:products,slug'],
        ]);

        $slug = $validated['slug'] ?? Str::slug($validated['name']);

        if (Product::query()->where('slug', $slug)->exists()) {
            $slug .= '-'.Str::lower(Str::random(4));
        }

        $product = Product::query()->create($this->withNormalizedGallery([
            ...$validated,
            'slug' => $slug,
            'stock' => $validated['stock'] ?? 50,
            'is_featured' => $validated['is_featured'] ?? false,
        ]));

        return response()->json([
            'data' => new ProductResource($product),
        ], 201);
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:120'],
            'price' => ['sometimes', 'required', 'integer', 'min:1'],
            'sale_price' => ['nullable', 'integer', 'min:1'],
            'sale_end_date' => ['nullable', 'date'],
            'category' => ['sometimes', 'required', 'string', 'max:60'],
            'image' => ['sometimes', 'required', 'url'],
            'badge' => ['nullable', 'string', 'max:30'],
            'description' => ['nullable', 'string'],
            'stock' => ['nullable', 'integer', 'min:0'],
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['url'],
            'is_featured' => ['nullable', 'boolean'],
            'slug' => ['nullable', 'string', 'max:120', 'unique:products,slug,'.$product->id],
        ]);

        if (isset($validated['name']) && ! isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $product->update($this->withNormalizedGallery($validated));

        return response()->json([
            'data' => new ProductResource($product->fresh()),
        ]);
    }

    public function destroy(Product $product)
    {
        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully.',
        ]);
    }

    public function uploadImage(Request $request)
    {
        $validated = $request->validate([
            'image' => ['required', 'image', 'max:5120'],
        ]);

        $file = $validated['image'];
        $extension = $file->getClientOriginalExtension() ?: 'jpg';
        $filename = 'product-'.time().'-'.Str::lower(Str::random(6)).'.'.$extension;
        $path = $file->storeAs('products', $filename, 'public');

        return response()->json([
            'data' => [
                'url' => url(Storage::url($path)),
            ],
            'message' => 'Image uploaded successfully.',
        ]);
    }

    private function withNormalizedGallery(array $data): array
    {
        $gallery = collect($data['gallery'] ?? [])
            ->filter()
            ->unique()
            ->values()
            ->take(3)
            ->all();

        if (empty($gallery) && ! empty($data['image'])) {
            $gallery = [$data['image']];
        }

        if (! empty($gallery)) {
            $data['image'] = $gallery[0];
            $data['gallery'] = $gallery;
        }

        return $data;
    }
}
