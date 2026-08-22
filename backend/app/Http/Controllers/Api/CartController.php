<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CartController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'token' => ['nullable', 'uuid'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.qty' => ['required', 'integer', 'min:1'],
        ]);

        $cart = isset($validated['token'])
            ? Cart::query()->firstOrCreate(['token' => $validated['token']])
            : Cart::query()->create(['token' => (string) Str::uuid()]);

        foreach ($validated['items'] as $line) {
            $item = CartItem::query()->firstOrNew([
                'cart_id' => $cart->id,
                'product_id' => $line['product_id'],
            ]);

            $item->qty = $line['qty'];
            $item->save();
        }

        $cart->load('items.product');

        return response()->json([
            'token' => $cart->token,
            'items' => $cart->items->map(function (CartItem $item) {
                return [
                    'product_id' => $item->product_id,
                    'qty' => $item->qty,
                    'product' => new ProductResource($item->product),
                    'line_total' => $item->product->price * $item->qty,
                ];
            }),
            'total' => $cart->items->sum(fn (CartItem $item) => $item->product->price * $item->qty),
        ]);
    }
}
