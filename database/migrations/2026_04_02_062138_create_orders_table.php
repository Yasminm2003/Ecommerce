<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
   public function up()
{
    Schema::create('orders', function (Blueprint $table) {
        $table->id();
        
        $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
        
        $table->string('nome_cliente');
        $table->string('email');
        $table->string('telefone')->nullable();
        $table->string('rua');
        $table->string('numero')->nullable();
        $table->string('cidade');
        $table->string('cep');
        $table->string('pagamento')->default('pix');
        $table->decimal('total', 10, 2);
        $table->string('status')->default('pendente');
        $table->timestamps();
    });
}

    public function down()
    {
        Schema::dropIfExists('orders');
    }
};