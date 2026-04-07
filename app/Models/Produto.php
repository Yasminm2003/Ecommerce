<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Produto extends Model
{
    use HasFactory;

    protected $fillable = [
        'nome',
        'descricao',
        'preco',
        'estoque',
        'imagem',
        'categoria', // Permite filtrar produtos por tipo (notebooks, celulares, etc)
    ];

    /**
     * Relação: um produto pode ter vários comentários
     */
    public function comentarios()
    {
        return $this->hasMany(Comentario::class);
    }

    /**
     * Relação: um produto pode ter várias avaliações
     */
    public function avaliacoes()
    {
        return $this->hasMany(Avaliacao::class);
    }
}