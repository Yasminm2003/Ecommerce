<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class UserAlterarController extends Controller
{
    public function alterar(Request $request)
    {
        $user = Auth::user();

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'email' => 'sometimes|required|email|unique:users,email,' . $user->id,
            'telefone' => 'sometimes|nullable|string|max:20',
            'senha_atual' => 'sometimes|required|string',
            'senha' => 'sometimes|nullable|string|min:6',
        ]);

        if (isset($validated['name'])) {
            $user->name = $validated['name'];
        }

        if (isset($validated['email'])) {
            $user->email = $validated['email'];
        }

        if (isset($validated['telefone'])) {
            $user->telefone = $validated['telefone'];
        }

        // 🔹 Tratamento específico para troca de senha
        if (isset($validated['senha'])) {
            // Se não informou a senha atual
            if (!isset($validated['senha_atual'])) {
                return response()->json([
                    'message' => 'Você precisa informar a senha atual para trocar a senha.'
                ], 422);
            }

            // Se a senha atual estiver incorreta
            if (!Hash::check($validated['senha_atual'], $user->password)) {
                return response()->json([
                    'message' => 'A senha atual informada está incorreta.'
                ], 422);
            }

            // Se a nova senha for igual à antiga
            if (Hash::check($validated['senha'], $user->password)) {
                return response()->json([
                    'message' => 'A nova senha não pode ser igual à senha atual.'
                ], 422);
            }

            // Atualiza para a nova senha
            $user->password = bcrypt($validated['senha']);
        }

        $user->save();

        return response()->json([
            'message' => 'Dados atualizados com sucesso!',
            'user' => $user
        ]);
    }
}
