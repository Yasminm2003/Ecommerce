<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Atributos que permitem preenchimento em massa (Mass Assignment).
     * O campo 'is_admin' é essencial aqui para que o Seeder funcione.
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'is_admin', 
    ];

    /**
     * Atributos que serão omitidos em respostas JSON da API.
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Conversão de tipos (Casting).
     * Garantimos que 'is_admin' retorne true/false em vez de 1/0.
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'is_admin' => 'boolean',
    ];
}
