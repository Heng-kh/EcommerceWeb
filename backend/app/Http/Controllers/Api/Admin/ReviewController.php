<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Review;

class ReviewController extends Controller
{
    public function index()
    {
        $reviews = Review::query()
            ->with(['product:id,name,slug,image', 'user:id,name,email'])
            ->latest()
            ->get()
            ->map(fn (Review $review) => [
                'id' => $review->id,
                'rating' => $review->rating,
                'comment' => $review->comment,
                'product_name' => $review->product?->name,
                'product_slug' => $review->product?->slug,
                'product_image' => $review->product?->image,
                'user_name' => $review->user?->name,
                'user_email' => $review->user?->email,
                'created_at' => $review->created_at?->toIso8601String(),
            ]);

        return response()->json(['data' => $reviews]);
    }

    public function destroy(Review $review)
    {
        $review->delete();

        return response()->json(['message' => 'Review deleted successfully.']);
    }
}
