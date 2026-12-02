<?php

namespace Tests\Feature;

use App\Models\CafeTable;
use App\Models\Category;
use App\Models\Menu;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    private function userWithRole(string $role): User
    {
        return User::factory()->create([
            'role' => $role,
            'is_active' => true,
        ]);
    }

    private function makeMenu(): Menu
    {
        $category = Category::create([
            'name' => 'QA Category',
            'slug' => 'qa-category-'.uniqid(),
            'is_active' => true,
        ]);

        return Menu::create([
            'category_id' => $category->id,
            'name' => 'QA Coffee',
            'slug' => 'qa-coffee-'.uniqid(),
            'price' => 20000,
            'cost_price' => 5000,
            'is_available' => true,
            'stock' => 10,
        ]);
    }

    private function makeOrder(): Order
    {
        return Order::create([
            'order_number' => 'QA-'.uniqid(),
            'customer_name' => 'Tamu QA',
            'order_type' => 'dine_in',
            'status' => 'pending',
            'subtotal' => 20000,
            'tax_amount' => 2000,
            'total_amount' => 22000,
        ]);
    }

    public function test_guest_cannot_access_protected_endpoints(): void
    {
        $this->getJson('/api/v1/users')->assertUnauthorized();
        $this->postJson('/api/v1/tables', [
            'table_number' => 'Meja Guest',
            'capacity' => 2,
        ])->assertUnauthorized();
    }

    public function test_dashboard_stats_is_admin_only(): void
    {
        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->getJson('/api/v1/dashboard/stats')
            ->assertOk();

        foreach (['cashier', 'kitchen'] as $role) {
            $this->actingAs($this->userWithRole($role), 'sanctum')
                ->getJson('/api/v1/dashboard/stats')
                ->assertForbidden();
        }
    }

    public function test_only_admin_can_manage_users(): void
    {
        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->getJson('/api/v1/users')
            ->assertOk();

        foreach (['cashier', 'kitchen'] as $role) {
            $this->actingAs($this->userWithRole($role), 'sanctum')
                ->getJson('/api/v1/users')
                ->assertForbidden();
        }
    }

    public function test_user_management_rejects_waiter_role(): void
    {
        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->postJson('/api/v1/users', [
                'name' => 'Mantan Pelayan',
                'email' => 'mantan-pelayan@cafe.com',
                'password' => 'password123',
                'role' => 'waiter',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('role');
    }

    public function test_admin_and_cashier_can_manage_tables_but_kitchen_cannot(): void
    {
        $this->actingAs($this->userWithRole('cashier'), 'sanctum')
            ->postJson('/api/v1/tables', [
                'table_number' => 'Meja Kasir',
                'capacity' => 4,
                'area' => 'indoor',
            ])
            ->assertCreated();

        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->postJson('/api/v1/tables', [
                'table_number' => 'Meja Admin',
                'capacity' => 2,
            ])
            ->assertCreated();

        $this->actingAs($this->userWithRole('kitchen'), 'sanctum')
            ->postJson('/api/v1/tables', [
                'table_number' => 'Meja Kitchen',
                'capacity' => 2,
            ])
            ->assertForbidden();
    }

    public function test_admin_and_cashier_can_manage_menu_catalog_but_kitchen_cannot(): void
    {
        foreach (['admin', 'cashier'] as $role) {
            $this->actingAs($this->userWithRole($role), 'sanctum')
                ->postJson('/api/v1/categories', ['name' => 'QA '.$role.' Category'])
                ->assertCreated();
        }

        $this->actingAs($this->userWithRole('kitchen'), 'sanctum')
            ->postJson('/api/v1/categories', ['name' => 'QA Kitchen Category'])
            ->assertForbidden();
    }

    public function test_cashier_can_create_update_and_delete_menu(): void
    {
        $cashier = $this->userWithRole('cashier');

        $categoryId = $this->actingAs($cashier, 'sanctum')
            ->postJson('/api/v1/categories', ['name' => 'QA Kasir Category'])
            ->assertCreated()
            ->json('data.id');

        $menuId = $this->actingAs($cashier, 'sanctum')
            ->postJson('/api/v1/menus', [
                'category_id' => $categoryId,
                'name' => 'Menu Kasir',
                'price' => 18000,
                'cost_price' => 7000,
                'is_available' => true,
                'stock' => 5,
            ])
            ->assertCreated()
            ->json('data.id');

        $this->actingAs($cashier, 'sanctum')
            ->postJson("/api/v1/menus/{$menuId}", [
                'category_id' => $categoryId,
                'name' => 'Menu Kasir Diperbarui',
                'price' => 20000,
                'cost_price' => 8000,
                'is_available' => true,
                'stock' => 4,
            ])
            ->assertOk();

        $this->assertDatabaseHas('menus', [
            'id' => $menuId,
            'name' => 'Menu Kasir Diperbarui',
        ]);

        $this->actingAs($cashier, 'sanctum')
            ->deleteJson("/api/v1/menus/{$menuId}")
            ->assertOk();

        $this->assertDatabaseMissing('menus', ['id' => $menuId]);
    }

    public function test_kitchen_can_read_orders_but_cannot_create_them(): void
    {
        $kitchen = $this->userWithRole('kitchen');
        $menu = $this->makeMenu();

        $this->actingAs($kitchen, 'sanctum')
            ->getJson('/api/v1/orders')
            ->assertOk();

        $this->actingAs($kitchen, 'sanctum')
            ->postJson('/api/v1/orders', [
                'order_type' => 'takeaway',
                'items' => [['menu_id' => $menu->id, 'quantity' => 1]],
            ])
            ->assertForbidden();
    }

    public function test_cashier_can_still_create_paid_order(): void
    {
        $menu = $this->makeMenu();

        $response = $this->actingAs($this->userWithRole('cashier'), 'sanctum')
            ->postJson('/api/v1/orders', [
                'order_type' => 'takeaway',
                'items' => [['menu_id' => $menu->id, 'quantity' => 1]],
                'payment' => [
                    'method' => 'cash',
                    'amount_paid' => 50000,
                ],
            ])
            ->assertCreated();

        $this->assertDatabaseHas('payments', [
            'order_id' => $response->json('data.id'),
        ]);
    }

    public function test_kitchen_can_update_order_status_but_cannot_process_payment(): void
    {
        $kitchen = $this->userWithRole('kitchen');
        $order = $this->makeOrder();

        $this->actingAs($kitchen, 'sanctum')
            ->patchJson("/api/v1/orders/{$order->id}/status", ['status' => 'processing'])
            ->assertOk();

        $this->actingAs($kitchen, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/pay", [
                'payment_method' => 'cash',
                'amount_paid' => 22000,
            ])
            ->assertForbidden();
    }

    public function test_cashier_can_process_payment(): void
    {
        $order = $this->makeOrder();

        $this->actingAs($this->userWithRole('cashier'), 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/pay", [
                'payment_method' => 'cash',
                'amount_paid' => 25000,
            ])
            ->assertOk();
    }

    public function test_admin_and_cashier_can_delete_orders_but_kitchen_cannot(): void
    {
        $cashierOrder = $this->makeOrder();

        $this->actingAs($this->userWithRole('cashier'), 'sanctum')
            ->deleteJson("/api/v1/orders/{$cashierOrder->id}")
            ->assertOk();

        $this->assertDatabaseMissing('orders', ['id' => $cashierOrder->id]);

        $kitchenOrder = $this->makeOrder();

        $this->actingAs($this->userWithRole('kitchen'), 'sanctum')
            ->deleteJson("/api/v1/orders/{$kitchenOrder->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('orders', ['id' => $kitchenOrder->id]);

        $adminOrder = $this->makeOrder();

        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->deleteJson("/api/v1/orders/{$adminOrder->id}")
            ->assertOk()
            ->assertJson([
                'success' => true,
                'message' => 'Pesanan berhasil dihapus',
            ]);

        $this->assertDatabaseMissing('orders', ['id' => $adminOrder->id]);
    }

    public function test_deleting_active_order_restores_stock_and_frees_table(): void
    {
        $menu = $this->makeMenu();
        $table = CafeTable::create([
            'table_number' => 'Meja Hapus Aktif',
            'capacity' => 4,
            'area' => 'indoor',
            'status' => 'available',
        ]);

        $orderId = $this->actingAs($this->userWithRole('cashier'), 'sanctum')
            ->postJson('/api/v1/orders', [
                'table_id' => $table->id,
                'order_type' => 'dine_in',
                'items' => [['menu_id' => $menu->id, 'quantity' => 3]],
                'payment' => [
                    'method' => 'cash',
                    'amount_paid' => 100000,
                ],
            ])
            ->assertCreated()
            ->json('data.id');

        $this->assertSame(7, $menu->fresh()->stock);
        $this->assertSame('occupied', $table->fresh()->status);
        $this->assertDatabaseHas('order_items', ['order_id' => $orderId]);
        $this->assertDatabaseHas('payments', ['order_id' => $orderId]);

        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->deleteJson("/api/v1/orders/{$orderId}")
            ->assertOk();

        $this->assertSame(10, $menu->fresh()->stock);
        $this->assertSame('available', $table->fresh()->status);
        $this->assertDatabaseMissing('order_items', ['order_id' => $orderId]);
        $this->assertDatabaseMissing('payments', ['order_id' => $orderId]);
    }

    public function test_deleting_completed_order_does_not_restore_stock(): void
    {
        $menu = $this->makeMenu();
        $table = CafeTable::create([
            'table_number' => 'Meja Hapus Selesai',
            'capacity' => 2,
            'area' => 'indoor',
            'status' => 'occupied',
        ]);

        $order = Order::create([
            'order_number' => 'QA-SELESAI-'.uniqid(),
            'table_id' => $table->id,
            'customer_name' => 'Tamu QA',
            'order_type' => 'dine_in',
            'status' => 'completed',
            'subtotal' => 40000,
            'tax_amount' => 4000,
            'total_amount' => 44000,
        ]);

        $order->items()->create([
            'menu_id' => $menu->id,
            'quantity' => 2,
            'unit_price' => 20000,
            'subtotal' => 40000,
            'item_status' => 'ready',
        ]);

        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->deleteJson("/api/v1/orders/{$order->id}")
            ->assertOk();

        $this->assertSame(10, $menu->fresh()->stock);
        $this->assertSame('available', $table->fresh()->status);
    }

    public function test_deleting_order_keeps_table_occupied_when_another_active_order_exists(): void
    {
        $table = CafeTable::create([
            'table_number' => 'Meja Hapus Ganda',
            'capacity' => 4,
            'area' => 'indoor',
            'status' => 'occupied',
        ]);

        $firstOrder = Order::create([
            'order_number' => 'QA-GANDA-1-'.uniqid(),
            'table_id' => $table->id,
            'customer_name' => 'Tamu QA',
            'order_type' => 'dine_in',
            'status' => 'pending',
            'subtotal' => 20000,
            'tax_amount' => 2000,
            'total_amount' => 22000,
        ]);

        $secondOrder = Order::create([
            'order_number' => 'QA-GANDA-2-'.uniqid(),
            'table_id' => $table->id,
            'customer_name' => 'Tamu QA',
            'order_type' => 'dine_in',
            'status' => 'processing',
            'subtotal' => 20000,
            'tax_amount' => 2000,
            'total_amount' => 22000,
        ]);

        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->deleteJson("/api/v1/orders/{$firstOrder->id}")
            ->assertOk();

        $this->assertSame('occupied', $table->fresh()->status);

        $this->actingAs($this->userWithRole('admin'), 'sanctum')
            ->deleteJson("/api/v1/orders/{$secondOrder->id}")
            ->assertOk();

        $this->assertSame('available', $table->fresh()->status);
    }
}
