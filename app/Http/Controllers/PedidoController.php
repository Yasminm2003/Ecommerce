<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PedidoController extends Controller
{
    /**
     * MÉTODO NOVO: Lista os pedidos para o React
     * É este método que preenche a tela "Minhas Compras"
     */
    public function index()
    {
        // Pega o ID do usuário logado pelo token (Sanctum)
        $userId = auth('sanctum')->id();

        if (!$userId) {
            return response()->json(['message' => 'Não autorizado'], 401);
        }

        // Retorna os pedidos do usuário com os itens incluídos (Eager Loading)
        $pedidos = Pedido::where('user_id', $userId)
            ->with('items') // Garante que a chave 'items' exista no JSON para o React
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($pedidos);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nome_cliente' => 'required|string|max:255',
            'email'        => 'required|email',
            'telefone'     => 'required|string',
            'rua'          => 'required|string',
            'numero'       => 'required|string',
            'cidade'       => 'required|string',
            'cep'          => 'required|string',
            'pagamento'    => 'required|string',
            'total'        => 'required|numeric',
            'items'        => 'required|array|min:1',
            'items.*.id'   => 'sometimes',
        ]);

        try {
            return DB::transaction(function () use ($request) {
                
                $cepLimpo = preg_replace('/[^0-9]/', '', $request->cep);

                // Tenta pegar o ID do usuário logado via Sanctum
                $userId = auth('sanctum')->id() ?? (User::where('id', 6)->exists() ? 6 : User::first()?->id);

                $pedido = Pedido::create([
                    'user_id'      => $userId, 
                    'nome_cliente' => $request->nome_cliente,
                    'email'        => $request->email,
                    'telefone'     => $request->telefone,
                    'rua'          => $request->rua,
                    'numero'       => $request->numero,
                    'cidade'       => $request->cidade,
                    'cep'          => $cepLimpo,
                    'pagamento'    => $request->pagamento,
                    'total'        => $request->total,
                    'status'       => 'pendente'
                ]);

                foreach ($request->items as $item) {
                    PedidoItem::create([
                        'pedido_id'  => $pedido->id,
                        'produto_id' => $item['produto_id'] ?? $item['id'] ?? null,
                        'nome'       => $item['nome'] ?? $item['title'] ?? $item['name'] ?? 'Produto',
                        'preco'      => $item['preco'] ?? $item['price'] ?? 0,
                        'quantidade' => $item['quantidade'] ?? $item['qty'] ?? 1,
                        // ✅ AJUSTE: Captura a imagem que vem do objeto do carrinho no React
                        'imagem'     => $item['imagem'] ?? $item['image'] ?? null, 
                    ]);
                }

                return response()->json([
                    'success' => true,
                    'message' => 'Pedido finalizado com sucesso!',
                    'pedido_id' => $pedido->id,
                    'cliente' => $pedido->nome_cliente
                ], 201);
            });

        } catch (\Exception $e) {
            Log::error("ERRO NO CHECKOUT: " . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Erro interno ao processar pedido.',
                'debug'   => $e->getMessage() 
            ], 500);
        }
    }

    public function show($id)
    {
        $pedido = Pedido::with('items')->find($id);

        if (!$pedido) {
            return response()->json(['message' => 'Pedido não encontrado'], 404);
        }

        return response()->json($pedido);
    }
}