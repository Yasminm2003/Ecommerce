<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Support\Facades\Auth;

class OrderController extends Controller
{
    /**
     * Listar apenas os pedidos do usuário logado
     * Isso impede que usuários novos vejam pedidos de outros.
     */
    public function index()
    {
        // auth()->id() pega o ID do usuário através do Token Sanctum
        $userId = auth()->id();

        $orders = Order::where('user_id', $userId)
            ->with('items')
            ->latest() // Traz os mais recentes primeiro
            ->get();

        return response()->json($orders);
    }

    /**
     * Criar novo pedido vinculado ao usuário
     */
    public function store(Request $request)
    {
        // Validação rigorosa
        $data = $request->validate([
            'nome_cliente' => 'required|string|max:255',
            'email'        => 'required|email',
            'telefone'     => 'nullable|string|max:50',
            'rua'          => 'required|string|max:255',
            'numero'       => 'nullable|string|max:50',
            'cidade'       => 'required|string|max:100',
            'cep'          => 'required|string|max:20',
            'pagamento'    => 'required|string',
            'total'        => 'required|numeric',
            'items'        => 'required|array',
            'items.*.produto_id' => 'required|integer',
            'items.*.nome'       => 'required|string',
            'items.*.preco'      => 'required|numeric',
            'items.*.quantidade' => 'required|integer|min:1',
        ]);

        // Criar o pedido vinculando ao ID do usuário autenticado
        $order = Order::create([
            'user_id'      => auth()->id(), // CRÍTICO: Vincula o pedido ao dono da conta
            'nome_cliente' => $data['nome_cliente'],
            'email'        => $data['email'],
            'telefone'     => $data['telefone'] ?? null,
            'rua'          => $data['rua'],
            'numero'       => $data['numero'] ?? null,
            'cidade'       => $data['cidade'],
            'cep'          => $data['cep'],
            'pagamento'    => $data['pagamento'],
            'total'        => $data['total'],
            'status'       => 'pendente',
        ]);

        // Criar os itens vinculados ao pedido
        foreach ($data['items'] as $item) {
            OrderItem::create([
                'order_id'   => $order->id,
                'produto_id' => $item['produto_id'],
                'nome'       => $item['nome'],
                'preco'      => $item['preco'],
                'quantidade' => $item['quantidade'],
            ]);
        }

        return response()->json([
            'message' => '✅ Pedido criado com sucesso!',
            'order'   => $order->load('items')
        ], 201);
    }

    /**
     * Mostrar detalhes de um pedido (Apenas se pertencer ao usuário)
     */
    public function show($id)
    {
        $order = Order::where('user_id', auth()->id())
            ->with('items')
            ->findOrFail($id);

        return response()->json($order);
    }

    /**
     * Atualizar status (Geralmente usado por admin, mas mantido aqui)
     */
    public function updateStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|string|in:pendente,pago,enviado,entregue',
        ]);

        $order = Order::findOrFail($id);
        $order->status = $request->status;
        $order->save();

        return response()->json([
            'message' => '✅ Status atualizado com sucesso!',
            'order'   => $order->load('items')
        ]);
    }
}