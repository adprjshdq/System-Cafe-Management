<?php

namespace Tests\Feature;

use App\Models\CafeTable;
use App\Models\Category;
use App\Models\Menu;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SecurityRemediationTest extends TestCase
{
    use RefreshDatabase;

    private function createUser(string $role, bool $isActive = true): User
    {
        return User::factory()->create([
            'role' => $role,
            'is_active' => $isActive,
        ]);
    }

    private function createCategoryAndMenu(): Menu
    {
        $category = Category::create([
            'name' => 'Kategori Security',
            'slug' => 'sec-cat-'.uniqid(),
            'is_active' => true,
        ]);

        return Menu::create([
            'category_id' => $category->id,
            'name' => 'Kopi Rahasia',
            'slug' => 'kopi-rahasia-'.uniqid(),
            'price' => 25000,
            'cost_price' => 10000, // Harga modal rahasia
            'is_available' => true,
            'stock' => 20,
        ]);
    }

    /**
     * VULN-01: Verifikasi endpoint /api/v1/tables mewajibkan autentikasi.
     */
    public function test_tables_endpoint_requires_authentication(): void
    {
        $this->getJson('/api/v1/tables')->assertUnauthorized();
    }

    /**
     * VULN-01: Kasir dan admin yang terautentikasi dapat membaca data meja.
     */
    public function test_authenticated_cashier_can_read_tables(): void
    {
        $cashier = $this->createUser('cashier');
        $this->actingAs($cashier, 'sanctum')
            ->getJson('/api/v1/tables')
            ->assertOk();
    }

    /**
     * VULN-02: Verifikasi atribut cost_price disembunyikan dari endpoint katalog menu publik.
     */
    public function test_menu_cost_price_is_hidden_from_public_api(): void
    {
        $menu = $this->createCategoryAndMenu();

        $response = $this->getJson('/api/v1/menus')
            ->assertOk();

        $data = $response->json('data');
        $this->assertNotEmpty($data);

        foreach ($data as $item) {
            $this->assertArrayNotHasKey('cost_price', $item, 'cost_price tidak boleh bocor pada respons publik!');
            $this->assertArrayHasKey('price', $item);
        }
    }

    /**
     * VULN-04: Verifikasi pengguna non-aktif ditolak oleh middleware meskipun membawa token valid.
     */
    public function test_deactivated_user_cannot_access_api(): void
    {
        $deactivatedUser = $this->createUser('cashier', false);

        $this->actingAs($deactivatedUser, 'sanctum')
            ->getJson('/api/v1/tables')
            ->assertForbidden()
            ->assertJson([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan atau sesi tidak valid. Hubungi administrator.',
            ]);
    }

    /**
     * VULN-08: Verifikasi pesanan yang sudah lunas tidak dapat dibayar ulang.
     */
    public function test_cannot_pay_already_completed_order(): void
    {
        $cashier = $this->createUser('cashier');
        $order = Order::create([
            'order_number' => 'ORD-LUNAS-'.uniqid(),
            'customer_name' => 'Tamu Lunas',
            'order_type' => 'dine_in',
            'status' => 'completed',
            'subtotal' => 25000,
            'tax_amount' => 2500,
            'total_amount' => 27500,
        ]);

        $this->actingAs($cashier, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/pay", [
                'payment_method' => 'cash',
                'amount_paid' => 30000,
            ])
            ->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'Pesanan ini sudah dibayar lunas sebelumnya.',
            ]);
    }

    /**
     * VULN-08: Verifikasi pesanan yang dibatalkan tidak dapat diproses pembayarannya.
     */
    public function test_cannot_pay_cancelled_order(): void
    {
        $cashier = $this->createUser('cashier');
        $order = Order::create([
            'order_number' => 'ORD-BATAL-'.uniqid(),
            'customer_name' => 'Tamu Batal',
            'order_type' => 'dine_in',
            'status' => 'cancelled',
            'subtotal' => 25000,
            'tax_amount' => 2500,
            'total_amount' => 27500,
        ]);

        $this->actingAs($cashier, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/pay", [
                'payment_method' => 'cash',
                'amount_paid' => 30000,
            ])
            ->assertStatus(422)
            ->assertJson([
                'success' => false,
                'message' => 'Tidak dapat memproses pembayaran untuk pesanan yang telah dibatalkan.',
            ]);
    }

    /**
     * VULN-09: Kasir TIDAK boleh menghapus meja master.
     */
    public function test_cashier_cannot_delete_master_tables(): void
    {
        $cashier = $this->createUser('cashier');
        $table = CafeTable::create([
            'table_number' => 'Meja Uji Hapus',
            'capacity' => 4,
            'area' => 'indoor',
            'status' => 'available',
        ]);

        $this->actingAs($cashier, 'sanctum')
            ->deleteJson("/api/v1/tables/{$table->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('tables', ['id' => $table->id]);
    }

    /**
     * VULN-09: Hanya Admin yang dapat menghapus meja master.
     */
    public function test_only_admin_can_delete_master_tables(): void
    {
        $admin = $this->createUser('admin');
        $table = CafeTable::create([
            'table_number' => 'Meja Admin Hapus',
            'capacity' => 2,
            'area' => 'indoor',
            'status' => 'available',
        ]);

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/v1/tables/{$table->id}")
            ->assertOk();

        $this->assertDatabaseMissing('tables', ['id' => $table->id]);
    }

    /**
     * VULN-12: Verifikasi input teks bebas dibersihkan dari tag HTML berbahaya (XSS sanitization).
     */
    public function test_free_text_inputs_are_stripped_of_html_tags(): void
    {
        $cashier = $this->createUser('cashier');
        $menu = $this->createCategoryAndMenu();

        $response = $this->actingAs($cashier, 'sanctum')
            ->postJson('/api/v1/orders', [
                'order_type' => 'takeaway',
                'customer_name' => '<script>alert("xss")</script>Pelanggan Aman',
                'notes' => '<b onmouseover="evil()">Catatan Khusus</b>',
                'items' => [
                    [
                        'menu_id' => $menu->id,
                        'quantity' => 1,
                        'notes' => '<i>Jangan pedas</i>',
                    ],
                ],
            ])
            ->assertCreated();

        $orderId = $response->json('data.id');
        $savedOrder = Order::with('items')->findOrFail($orderId);

        $this->assertSame('alert("xss")Pelanggan Aman', $savedOrder->customer_name);
        $this->assertSame('Catatan Khusus', $savedOrder->notes);
        $this->assertSame('Jangan pedas', $savedOrder->items->first()->notes);
    }
}
