<?php

use App\Models\User;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Cabut token dan hapus akun pelayan sebelum role dihapus dari enum.
        $waiterIds = DB::table('users')->where('role', 'waiter')->pluck('id');

        if ($waiterIds->isNotEmpty()) {
            DB::table('personal_access_tokens')
                ->where('tokenable_type', User::class)
                ->whereIn('tokenable_id', $waiterIds)
                ->delete();

            DB::table('users')->whereIn('id', $waiterIds)->delete();
        }

        // SQLite menyimpan enum sebagai varchar, sehingga hanya MySQL/MariaDB
        // yang perlu diperbarui di level skema.
        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'cashier', 'kitchen') NOT NULL DEFAULT 'cashier'");
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::connection()->getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('admin', 'cashier', 'kitchen', 'waiter') NOT NULL DEFAULT 'cashier'");
        }
    }
};
