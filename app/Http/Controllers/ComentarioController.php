<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Comentario;
use App\Models\Produto;
use Illuminate\Support\Facades\Auth;

class ComentarioController extends Controller
{
    public function store(Request $request, $id)
    {
        // 🔥 Valida apenas o texto do comentário
        $request->validate([
            'texto' => 'required|string',
        ]);

        // 🔥 Define usuário: logado ou Anônimo
        $usuario = Auth::check() ? Auth::user()->name : 'Anônimo';

        // 🔥 Cria comentário
        Comentario::create([
            'usuario' => $usuario,
            'texto' => $request->texto,
            'produto_id' => $id,
        ]);

        // 🔥 Retorna produto atualizado com comentários e avaliações
        $produto = Produto::with(['comentarios', 'avaliacoes'])->findOrFail($id);

        // 🔥 Calcula média das avaliações
        $produto->media_avaliacoes = $produto->avaliacoes->avg('nota')
            ? round($produto->avaliacoes->avg('nota'), 1)
            : null;

        return response()->json($produto);
    }
}