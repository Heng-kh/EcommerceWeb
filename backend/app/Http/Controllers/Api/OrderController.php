<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $orders = Order::query()
            ->with(['items.product'])
            ->where('customer_email', $user->email)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $orders,
        ]);
    }

    public function show(Request $request, Order $order)
    {
        $user = $request->user();

        if ($order->customer_email !== $user->email) {
            return response()->json(['message' => 'Order not found.'], 404);
        }

        $order->load('items.product');

        return response()->json([
            'data' => [
                'id' => $order->id,
                'order_number' => $order->order_number,
                'customer_name' => $order->customer_name,
                'customer_email' => $order->customer_email,
                'phone' => $order->phone,
                'address' => $order->address,
                'city' => $order->city,
                'zip' => $order->zip,
                'payment_method' => $order->payment_method,
                'status' => $order->status,
                'tracking_number' => $order->tracking_number,
                'total' => $order->total,
                'created_at' => $order->created_at?->toIso8601String(),
                'updated_at' => $order->updated_at?->toIso8601String(),
                'items' => $order->items->map(fn ($item) => [
                    'id' => $item->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product_name,
                    'price' => $item->price,
                    'qty' => $item->qty,
                    'image' => $item->product?->image,
                ]),
            ],
        ]);
    }
}
