<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Pedido;
use App\Models\PedidoItem;
use App\Models\Produto;
use Illuminate\Support\Facades\DB;

class CheckoutController extends Controller
{
    public function store(Request $request)
    {
        $user = $request->user();

        //Validação 
        $request->validate([
            'items' => 'required|array',
            'total' => 'required|numeric',
        ]);

        return DB::transaction(function () use ($request, $user) {
            // Cria o Pedido principal
            $pedido = Pedido::create([
                'user_id' => $user->id,
                'total' => $request->total,
                'status' => 'Pendente',
            ]);

            //Salva os itens do pedido com a FOTO atual
            foreach ($request->items as $item) {
                $produto = Produto::find($item['id']);

                PedidoItem::create([
                    'pedido_id' => $pedido->id,
                    'produto_id' => $item['id'],
                    'nome' => $item['nome'],
                    'quantidade' => $item['qty'],
                    'preco' => $item['preco'],
                    // O pulo do gato: Salvando a foto do produto no histórico do pedido
                    'imagem' => $produto ? $produto->imagem : null, 
                ]);
            }

            return response()->json([
                'message' => 'Pedido realizado com sucesso!',
                'pedido_id' => $pedido->id
            ], 201);
        });
    }
}