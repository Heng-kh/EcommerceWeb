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
            'phone' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:120'],
            'zip' => ['nullable', 'string', 'max:20'],
            'payment_method' => ['nullable', 'string', 'in:cod,credit_card,paypal,bank_transfer,khqr'],
            'coupon_code' => ['nullable', 'string'],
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

        $subtotal = (int) $cart->items->sum(function ($item) {
            $price = $item->product->sale_price ?? $item->product->price;
            return $price * $item->qty;
        });

        $discountAmount = 0;
        $coupon = null;

        if (!empty($validated['coupon_code'])) {
            $coupon = \App\Models\Coupon::where('code', $validated['coupon_code'])->first();
            if ($coupon && $coupon->isValid()) {
                if ($coupon->type === 'percent') {
                    $discountAmount = (int) round($subtotal * ($coupon->value / 100));
                } else {
                    $discountAmount = (int) $coupon->value;
                }
                
                if ($discountAmount > $subtotal) {
                    $discountAmount = $subtotal;
                }
            } else {
                $coupon = null; // invalid coupon
            }
        }

        $subtotalAfterDiscount = $subtotal - $discountAmount;
        $shipping = $subtotalAfterDiscount >= 120 ? 0 : 12;
        $total = $subtotalAfterDiscount + $shipping;

        // Validate stock before placing order
        foreach ($cart->items as $item) {
            if ($item->product->stock < $item->qty) {
                return response()->json([
                    'message' => "Insufficient stock for product: {$item->product->name}",
                ], 422);
            }
        }

        $order = Order::query()->create([
            'order_number' => 'KW-'.strtoupper(Str::random(8)),
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'city' => $validated['city'] ?? null,
            'zip' => $validated['zip'] ?? null,
            'payment_method' => $validated['payment_method'] ?? 'cod',
            'status' => 'pending',
            'total' => $total,
            'discount_amount' => $discountAmount,
            'coupon_code' => $coupon ? $coupon->code : null,
        ]);

        foreach ($cart->items as $item) {
            OrderItem::query()->create([
                'order_id' => $order->id,
                'product_id' => $item->product_id,
                'product_name' => $item->product->name,
                'price' => $item->product->sale_price ?? $item->product->price,
                'qty' => $item->qty,
            ]);

            // Decrement the stock
            $item->product->decrement('stock', $item->qty);
        }
        
        if ($coupon) {
            $coupon->increment('used_count');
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
                'payment_method' => $order->payment_method,
            ],
        ], 201);
    }
}
