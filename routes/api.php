<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProdutoController;
use App\Http\Controllers\PedidoController;
use App\Http\Controllers\ComentarioController;
use App\Http\Controllers\AvaliacaoController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserAlterarController;
// Importação do novo controller que vamos criar
use App\Http\Controllers\CheckoutController;


/*
|--------------------------------------------------------------------------
| Rotas Públicas (Acesso sem Login)
|--------------------------------------------------------------------------
*/

// Auth
Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

// Produtos
Route::get('/produtos', [ProdutoController::class, 'index']);
Route::get('/produtos/{id}', [ProdutoController::class, 'show']);

/*
|--------------------------------------------------------------------------
| Rotas Protegidas (Requer Token Sanctum) - CLIENTE
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    
    // Autenticação e Perfil
    Route::post('/logout', [AuthController::class, 'logout']);
    // Rota de checkout adicionada aqui
    Route::post('/checkout', [CheckoutController::class, 'store']); 
    Route::get('/user', [UserController::class, 'perfil']);
    Route::put('/user/alterar', [UserAlterarController::class, 'alterar']);
    
    // GESTÃO DE PEDIDOS (CLIENTE)
    Route::post('/pedidos', [PedidoController::class, 'store']); // Checkout protegido
    Route::get('/pedidos', [PedidoController::class, 'index']); 
    Route::get('/pedidos/{id}', [PedidoController::class, 'show']); 

    // Comentários e Avaliações
    Route::post('/produtos/{id}/comentarios', [ComentarioController::class, 'store']);
    Route::post('/produtos/{id}/avaliacoes', [AvaliacaoController::class, 'store']);
    Route::get('/comentarios/user', [ComentarioController::class, 'comentariosDoUsuario']);

    // Helpers de Perfil
    Route::get('/user/pedidos', [UserController::class, 'pedidos']);
    Route::get('/user/comprados', [UserController::class, 'comprados']);
});

/*
|--------------------------------------------------------------------------
| Rotas Exclusivas de Admin (Requer Token + isAdmin) - DONO
|--------------------------------------------------------------------------
*/
Route::middleware(['auth:sanctum', 'isAdmin'])->group(function () {
    
    // Gestão de Produtos (CRUD Admin)
    Route::post('/produtos', [ProdutoController::class, 'store']);
    Route::put('/produtos/{id}', [ProdutoController::class, 'update']);
    Route::delete('/produtos/{id}', [ProdutoController::class, 'destroy']);
    
    // Gestão de Pedidos (Apenas Admin altera status de pagamento/entrega)
    Route::patch('/pedidos/{id}/status', [PedidoController::class, 'updateStatus']);
});