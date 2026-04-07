<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Avaliacao;
use App\Models\Produto;
use Illuminate\Support\Facades\Auth;

class AvaliacaoController extends Controller
{
    public function store(Request $request, $id)
    {
        $request->validate([
            'nota' => 'required|integer|min:1|max:5',
        ]);

        $usuario = Auth::check() ? Auth::user()->name : 'Anônimo';

        Avaliacao::create([
            'produto_id' => $id,
            'usuario' => $usuario,
            'nota' => $request->nota,
        ]);

        $produto = Produto::with(['comentarios', 'avaliacoes'])->findOrFail($id);

        $produto->media_avaliacoes = $produto->avaliacoes->avg('nota')
            ? round($produto->avaliacoes->avg('nota'), 1)
            : null;

        return response()->json($produto);
    }
}