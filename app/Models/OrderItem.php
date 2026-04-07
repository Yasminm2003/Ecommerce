<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderItem extends Model
{
    use HasFactory;

    // Campos que podem ser preenchidos em massa
    protected $fillable = [
        'order_id',
        'produto_id',
        'nome',
        'preco',
        'quantidade',
    ];

    // Relacionamento: item pertence a um pedido
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    // Relacionamento: item pertence a um produto
    public function produto()
    {
        return $this->belongsTo(Produto::class);
    }
}