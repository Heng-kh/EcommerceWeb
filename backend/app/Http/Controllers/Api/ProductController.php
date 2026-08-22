<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::query()->orderBy('id');

        if ($request->filled('category')) {
            $category = $request->string('category')->trim()->toString();
            if ($category !== '' && $category !== 'All') {
                $query->where('category', $category);
            }
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        if ($request->filled('q')) {
            $search = $request->string('q')->trim()->toString();
            $query->where(function ($builder) use ($search) {
                $builder
                    ->where('name', 'like', '%'.$search.'%')
                    ->orWhere('category', 'like', '%'.$search.'%');
            });
        }

        $products = $query->get();

        return response()->json([
            'data' => ProductResource::collection($products),
            'featured' => ProductResource::collection(
                Product::query()->where('is_featured', true)->orderBy('id')->get()
            ),
            'meta' => [
                'count' => $products->count(),
                'categories' => Product::query()->distinct()->orderBy('category')->pluck('category'),
            ],
        ]);
    }

    public function show(string $slug)
    {
        $product = Product::query()->where('slug', $slug)->firstOrFail();

        return response()->json([
            'data' => new ProductResource($product),
        ]);
    }
}
