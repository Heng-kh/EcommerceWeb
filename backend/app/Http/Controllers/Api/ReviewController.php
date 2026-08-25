<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Review;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index($slug)
    {
        $product = Product::query()->where('slug', $slug)->firstOrFail();

        $reviews = Review::query()
            ->with('user:id,name')
            ->where('product_id', $product->id)
            ->latest()
            ->get()
            ->map(fn (Review $review) => [
                'id' => $review->id,
                'rating' => $review->rating,
                'comment' => $review->comment,
                'user_name' => $review->user->name ?? 'Anonymous',
                'created_at' => $review->created_at?->toIso8601String(),
            ]);

        $avgRating = $reviews->avg('rating');

        return response()->json([
            'data' => $reviews,
            'meta' => [
                'average_rating' => round($avgRating, 1),
                'total' => $reviews->count(),
            ],
        ]);
    }

    public function store(Request $request, Product $product)
    {
        $user = $request->user();

        $existing = Review::query()
            ->where('product_id', $product->id)
            ->where('user_id', $user->id)
            ->exists();

        if ($existing) {
            return response()->json([
                'message' => 'You have already reviewed this product.',
            ], 422);
        }

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $review = Review::query()->create([
            'product_id' => $product->id,
            'user_id' => $user->id,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
        ]);

        return response()->json([
            'data' => [
                'id' => $review->id,
                'rating' => $review->rating,
                'comment' => $review->comment,
                'user_name' => $user->name,
                'created_at' => $review->created_at?->toIso8601String(),
            ],
            'message' => 'Review submitted successfully.',
        ], 201);
    }
}
