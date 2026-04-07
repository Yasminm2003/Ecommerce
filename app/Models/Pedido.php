<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Pedido extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'nome_cliente', 'email', 'telefone', 
        'rua', 'numero', 'cidade', 'cep', 'pagamento', 'total', 'status'
    ];

    public function items()
    {
        return $this->hasMany(PedidoItem::class);
    }
}