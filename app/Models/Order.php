<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    use HasFactory;

    // Campos que podem ser preenchidos em massa (mass assignment)
    protected $fillable = [
        'user_id',
        'nome_cliente',
        'email',
        'telefone',
        'rua',
        'numero',
        'cidade',
        'cep',
        'pagamento',
        'total',
        'status',
    ];

    // Relacionamento: um pedido tem vários itens
    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    // Relacionamento: um pedido pode pertencer a um usuário
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}