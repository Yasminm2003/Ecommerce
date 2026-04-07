<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // 🔹 Login
    public function login(Request $request)
    {
        $credentials = $request->only('email', 'password');

        if (!Auth::attempt($credentials)) {
            return response()->json([
                'success' => false,
                'message' => 'Credenciais inválidas'
            ], 401);
        }

        $user = Auth::user();

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'user'    => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                // 🔹 Converte is_admin (0/1) para adm (user/admin)
                'adm'   => $user->is_admin == 1 ? 'admin' : 'user',
                
            ],
            'token'   => $token
        ]);
    }

    // Cadastro
    public function register(Request $request)
    {
        $request->validate([
            'name'     => 'required|string|max:255',
            'email'    => 'required|string|email|unique:users',
            'password' => 'required|string|min:6',
            'adm'      => 'in:user,admin'
        ]);

        $user = User::create([
            'name'     => $request->name,
            'email'    => $request->email,
            'password' => Hash::make($request->password),
            // 🔹 Salva corretamente no campo is_admin
            'is_admin' => $request->adm === 'admin' ? 1 : 0,
        ]);

        // Gera token Sanctum já no cadastro
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'success' => true,
            'user'    => [
                'id'    => $user->id,
                'name'  => $user->name,
                'email' => $user->email,
                // Converte is_admin (0/1) para adm (user/admin) 
                'adm'   => $user->is_admin == 1 ? 'admin' : 'user',
            ],
            'token'   => $token
        ], 201);
    }

    // Logout
    public function logout(Request $request)
    {
        // Invalida todos os tokens do usuário
        $request->user()->tokens()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logout realizado com sucesso'
        ]);
    }
}
