<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Pedido;
use App\Models\Compra;

class UserController extends Controller
{
    // Perfil do usuário logado
    public function perfil()
    {
        $user = Auth::user();

        return response()->json([
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
        ]);
    }

    // Pedidos do usuário
    public function pedidos()
    {
        $user = Auth::user();
        $pedidos = Pedido::where('user_id', $user->id)->get();

        return response()->json($pedidos);
    }

    // Produtos comprados
    public function comprados()
    {
        $user = Auth::user();
        $comprados = Compra::where('user_id', $user->id)
            ->with('produto')
            ->get();

        return response()->json($comprados);
    }

    // Alterar dados do usuário
    public function alterar(Request $request)
    {
        $user = Auth::user();

        $request->validate([
            'name' => 'string|max:255',
            'email' => 'email|max:255|unique:users,email,' . $user->id,
            'password' => 'nullable|string|min:6|confirmed',
        ]);

        if ($request->name) $user->name = $request->name;
        if ($request->email) $user->email = $request->email;
        if ($request->password) $user->password = bcrypt($request->password);

        $user->save();

        return response()->json([
            'id'    => $user->id,
            'name'  => $user->name,
            'email' => $user->email,
        ]);
    }
}