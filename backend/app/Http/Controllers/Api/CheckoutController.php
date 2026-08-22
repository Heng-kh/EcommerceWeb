<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'token' => ['required', 'uuid'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_email' => ['required', 'email', 'max:255'],
        ]);

        $cart = Cart::query()
            ->with('items.product')
            ->where('token', $validated['token'])
            ->firstOrFail();

        if ($cart->items->isEmpty()) {
            return response()->json([
                'message' => 'Cart is empty.',
            ], 422);
        }

        $subtotal = $cart->items->sum(fn ($item) => $item->product->price * $item->qty);
        $shipping = $subtotal >= 120 ? 0 : 12;
        $total = $subtotal + $shipping;

        $order = Order::query()->create([
            'order_number' => 'KW-'.strtoupper(Str::random(8)),
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'status' => 'pending',
            'total' => $total,
        ]);

        foreach ($cart->items as $item) {
            OrderItem::query()->create([
                'order_id' => $order->id,
                'product_id' => $item->product_id,
                'product_name' => $item->product->name,
                'price' => $item->product->price,
                'qty' => $item->qty,
            ]);
        }

        $cart->items()->delete();

        return response()->json([
            'message' => 'Checkout intent created.',
            'order' => [
                'order_number' => $order->order_number,
                'status' => $order->status,
                'total' => $order->total,
                'customer_name' => $order->customer_name,
                'customer_email' => $order->customer_email,
            ],
        ], 201);
    }
}
