<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class IsAdmin
{
    /**
     * Filtra requisições de entrada para permitir apenas administradores.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // 1. O $request->user() obtém o usuário autenticado via Sanctum.
        // 2. Comparamos com '1' para garantir que apenas o Admin passe.
        if ($request->user() && (int) $request->user()->is_admin === 1) {
            return $next($request);
        }

        // Resposta padrão de erro de permissão (403 Forbidden)
        return response()->json([
            'status' => 'error',
            'message' => 'Acesso negado. Esta operação exige privilégios de administrador.'
        ], 403);
    }
}