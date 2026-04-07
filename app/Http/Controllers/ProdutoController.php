<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Produto;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use Exception;

class ProdutoController extends Controller
{
    // Listar todos os produtos
    public function index(Request $request)
    {
        $query = Produto::with(['comentarios', 'avaliacoes']);

        if ($request->has('categoria')) {
            $query->where('categoria', $request->categoria);
        }

        $produtos = $query->get();

        // Cálculo de média otimizado
        $produtos->each(function($produto) {
            $media = $produto->avaliacoes->avg('nota');
            $produto->media_avaliacoes = $media ? round($media, 1) : null;
        });

        return response()->json($produtos);
    }

    // Criar novo produto
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome'      => 'required|string|max:255',
            'descricao' => 'nullable|string',
            'preco'     => 'required|numeric|min:0.01', // Impede preço negativo ou zero
            'estoque'   => 'required|integer|min:0',    // Impede estoque negativo
            'categoria' => 'required|string',
            'imagem'    => 'nullable|image|mimes:jpg,jpeg,png|max:2048', // Limite de 2MB
        ]);

        try {
            if ($request->hasFile('imagem')) {
                $file = $request->file('imagem');
                $filename = time() . '_' . $file->getClientOriginalName();
                $path = $file->storeAs('produtos', $filename, 'public');
                $validated['imagem'] = ltrim($path, '/');
            }

            $produto = Produto::create($validated);
            return response()->json($produto, 201);

        } catch (Exception $e) {
            return response()->json(['error' => 'Erro ao salvar produto'], 500);
        }
    }

    // Mostrar produto específico
    public function show($id)
    {
        try {
            $produto = Produto::with(['comentarios', 'avaliacoes'])->findOrFail($id);
            $media = $produto->avaliacoes->avg('nota');
            $produto->media_avaliacoes = $media ? round($media, 1) : null;
            
            return response()->json($produto);
        } catch (Exception $e) {
            return response()->json(['error' => 'Produto não encontrado'], 404);
        }
    }

    // Atualizar produto
    public function update(Request $request, $id)
    {
        $produto = Produto::findOrFail($id);

        $validated = $request->validate([
            'nome'      => 'required|string|max:255',
            'descricao' => 'nullable|string',
            'preco'     => 'required|numeric|min:0.01',
            'estoque'   => 'required|integer|min:0',
            'categoria' => 'required|string',
            'imagem'    => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        return DB::transaction(function () use ($request, $produto, $validated) {
            if ($request->hasFile('imagem')) {
                // Remove imagem antiga fisicamente
                if ($produto->imagem) {
                    Storage::disk('public')->delete($produto->imagem);
                }
                
                $file = $request->file('imagem');
                $filename = time() . '_' . $file->getClientOriginalName();
                $path = $file->storeAs('produtos', $filename, 'public');
                $validated['imagem'] = ltrim($path, '/');
            } else {
                // Importante: Se não enviou imagem nova, mantém a que já existe no banco
                unset($validated['imagem']); 
            }

            $produto->update($validated);
            return response()->json($produto);
        });
    }

    // Excluir produto
    public function destroy($id)
    {
        try {
            $produto = Produto::findOrFail($id);

            return DB::transaction(function () use ($produto) {
                // Primeiro deletamos o arquivo
                if ($produto->imagem) {
                    Storage::disk('public')->delete($produto->imagem);
                }

                // Depois deletamos do banco
                $produto->delete();

                return response()->json(['message' => 'Produto removido com sucesso']);
            });
        } catch (Exception $e) {
            return response()->json(['error' => 'Erro ao excluir produto'], 500);
        }
    }
}