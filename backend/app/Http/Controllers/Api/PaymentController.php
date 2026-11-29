<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CafeTable;
use App\Models\Order;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    /**
     * Memproses pembayaran pesanan dengan validasi status dan transaksi atomik.
     */
    public function store(Request $request, Order $order): JsonResponse
    {
        // Cegah pembayaran ganda pada pesanan yang sudah lunas (VULN-08)
        if ($order->status === 'completed' || ($order->payment && $order->payment->payment_status === 'completed')) {
            return response()->json([
                'success' => false,
                'message' => 'Pesanan ini sudah dibayar lunas sebelumnya.',
            ], 422);
        }

        // Cegah pembayaran pada pesanan yang dibatalkan
        if ($order->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat memproses pembayaran untuk pesanan yang telah dibatalkan.',
            ], 422);
        }

        $validated = $request->validate([
            'payment_method' => 'required|in:cash,qris,transfer',
            'amount_paid' => 'required|numeric|min:' . $order->total_amount,
            'reference_no' => 'nullable|string|max:100',
        ]);

        return DB::transaction(function () use ($validated, $order) {
            $amountPaid = (float) $validated['amount_paid'];
            $changeAmount = max(0, $amountPaid - (float) $order->total_amount);

            $payment = Payment::create([
                'order_id' => $order->id,
                'amount_paid' => $amountPaid,
                'change_amount' => $changeAmount,
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'completed',
                'reference_no' => isset($validated['reference_no']) ? strip_tags($validated['reference_no']) : null,
                'paid_at' => now(),
            ]);

            // Jika pesanan sudah disajikan/siap (ready), pembayaran menyelesaikannya dan membebaskan meja
            if ($order->status === 'ready') {
                $order->update(['status' => 'completed']);

                if ($order->table_id) {
                    $hasOtherActiveOrders = Order::where('table_id', $order->table_id)
                        ->where('id', '!=', $order->id)
                        ->whereIn('status', ['pending', 'processing', 'ready'])
                        ->exists();

                    if (! $hasOtherActiveOrders) {
                        CafeTable::where('id', $order->table_id)->update(['status' => 'available']);
                    }
                }
            }

            $order->load(['table', 'user', 'items.menu', 'payment']);

            return response()->json([
                'success' => true,
                'message' => 'Pembayaran berhasil diproses',
                'data' => [
                    'order' => $order,
                    'payment' => $payment,
                ],
            ]);
        });
    }

    public function receipt(Order $order): JsonResponse
    {
        $order->load(['table', 'user', 'items.menu', 'payment']);

        return response()->json([
            'success' => true,
            'data' => [
                'cafe_name' => 'Aroma Kopi & Cafe',
                'cafe_address' => 'Jl. Grafika No. 1, Yogyakarta',
                'cafe_phone' => '+62 812-3456-7890',
                'order' => $order,
            ],
        ]);
    }
}
