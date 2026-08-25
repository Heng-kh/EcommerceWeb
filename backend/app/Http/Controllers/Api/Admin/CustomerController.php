<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\User;

class CustomerController extends Controller
{
    public function index()
    {
        $customers = User::query()
            ->where('is_admin', false)
            ->latest()
            ->get()
            ->map(fn (User $user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'orders_count' => Order::query()->where('customer_email', $user->email)->count(),
                'created_at' => $user->created_at?->toIso8601String(),
            ]);

        return response()->json(['data' => $customers]);
    }

    public function show(User $user)
    {
        $orders = Order::query()
            ->where('customer_email', $user->email)
            ->with('items')
            ->latest()
            ->get();

        return response()->json([
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'avatar_url' => $user->avatar_url,
                'created_at' => $user->created_at?->toIso8601String(),
                'orders' => $orders,
            ],
        ]);
    }

    public function destroy(User $user)
    {
        if ($user->is_admin) {
            return response()->json(['message' => 'Cannot delete an admin account.'], 403);
        }

        $user->delete();

        return response()->json(['message' => 'Customer deleted successfully.']);
    }
}
