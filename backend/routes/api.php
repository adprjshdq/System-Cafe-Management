<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\TableController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

// Health Check / Ping
Route::get('/ping', function () {
    return response()->json([
        'success' => true,
        'message' => 'Cafe Management System API is running smoothly',
        'timestamp' => now()->toIso8601String(),
    ]);
});

Route::prefix('v1')->group(function () {
    // Auth Public — Dilindungi Rate Limiting untuk mencegah Brute-Force (VULN-03)
    Route::post('/auth/login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1');

    // Public Read Catalog untuk Tamu / Menu Display
    Route::get('/menus', [MenuController::class, 'index']);
    Route::get('/categories', [CategoryController::class, 'index']);

    // Protected Routes (Sanctum)
    Route::middleware('auth:sanctum')->group(function () {
        // Auth Current User — semua role yang login
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        // Dashboard Analytics — hanya admin
        Route::get('/dashboard/stats', [DashboardController::class, 'stats'])
            ->middleware('role:admin');

        // Master Data Kategori & Menu — admin & kasir.
        // Kasir dapat menambah, mengubah, dan menghapus menu seperti admin.
        Route::middleware('role:cashier')->group(function () {
            Route::post('/categories', [CategoryController::class, 'store']);

            Route::post('/menus', [MenuController::class, 'store']);
            Route::get('/menus/{menu}', [MenuController::class, 'show']);
            Route::post('/menus/{menu}', [MenuController::class, 'update']);
            Route::patch('/menus/{menu}/toggle-availability', [MenuController::class, 'toggleAvailability']);
            Route::delete('/menus/{menu}', [MenuController::class, 'destroy']);
        });

        // Ubah & hapus kategori — hanya admin.
        Route::middleware('role:admin')->group(function () {
            Route::put('/categories/{category}', [CategoryController::class, 'update']);
            Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);
        });

        // Data Meja Kafe — Memerlukan autentikasi kasir/dapur/admin (VULN-01)
        Route::get('/tables', [TableController::class, 'index'])
            ->middleware('role:cashier,kitchen');

        // Kelola Meja — Kasir & Admin dapat membuat, mengubah data, dan mengubah status meja
        Route::middleware('role:cashier')->group(function () {
            Route::post('/tables', [TableController::class, 'store']);
            Route::put('/tables/{table}', [TableController::class, 'update']);
            Route::patch('/tables/{table}/status', [TableController::class, 'updateStatus']);
        });

        // Hapus Meja — Hanya Admin (VULN-09)
        Route::delete('/tables/{table}', [TableController::class, 'destroy'])
            ->middleware('role:admin');

        // Transaksi & Pesanan
        // Lihat riwayat: kasir & dapur (KDS membutuhkan daftar pesanan).
        Route::get('/orders', [OrderController::class, 'index'])
            ->middleware('role:cashier,kitchen');
        Route::get('/orders/{order}', [OrderController::class, 'show'])
            ->middleware('role:cashier,kitchen');

        // Hapus riwayat pesanan — admin & kasir.
        Route::delete('/orders/{order}', [OrderController::class, 'destroy'])
            ->middleware('role:cashier');

        // Buat pesanan: kasir (POS dari meja).
        Route::post('/orders', [OrderController::class, 'store'])
            ->middleware('role:cashier');

        // Ubah status pesanan/item: kasir & dapur.
        Route::patch('/orders/{order}/status', [OrderController::class, 'updateStatus'])
            ->middleware('role:cashier,kitchen');
        Route::patch('/order-items/{item}/status', [OrderController::class, 'updateItemStatus'])
            ->middleware('role:cashier,kitchen');

        // Pembayaran & Struk Kasir — admin & kasir
        Route::middleware('role:cashier')->group(function () {
            Route::post('/orders/{order}/pay', [PaymentController::class, 'store']);
            Route::get('/orders/{order}/receipt', [PaymentController::class, 'receipt']);
        });

        // Kelola Pengguna — hanya admin
        Route::middleware('role:admin')->group(function () {
            Route::get('/users', [UserController::class, 'index']);
            Route::post('/users', [UserController::class, 'store']);
            Route::get('/users/{user}', [UserController::class, 'show']);
            Route::put('/users/{user}', [UserController::class, 'update']);
            Route::patch('/users/{user}/toggle-status', [UserController::class, 'toggleStatus']);
            Route::delete('/users/{user}', [UserController::class, 'destroy']);
        });
    });
});
