<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Batasi akses endpoint berdasarkan status aktif dan role staf.
     *
     * Pengguna harus aktif (is_active = true). Admin selalu memiliki akses penuh.
     * Role lain harus cocok dengan salah satu role yang didaftarkan pada middleware.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! $user->is_active) {
            // Cabut token yang sedang dipakai jika akun terdeteksi nonaktif
            $request->user()?->currentAccessToken()?->delete();

            return response()->json([
                'success' => false,
                'message' => 'Akun Anda dinonaktifkan atau sesi tidak valid. Hubungi administrator.',
            ], 403);
        }

        if ($user->role === 'admin' || in_array($user->role, $roles, true)) {
            return $next($request);
        }

        return response()->json([
            'success' => false,
            'message' => 'Anda tidak memiliki akses ke fitur ini.',
        ], 403);
    }
}
