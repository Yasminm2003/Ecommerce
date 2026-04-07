<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
{
    Schema::create('pedidos', function (Blueprint $table) {
        $table->id();
    
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        
        
        $table->string('nome_cliente');
        $table->string('email');
        $table->string('telefone');
        $table->string('rua');
        $table->string('numero');
        $table->string('cidade');
        $table->string('cep');
        
        
        $table->string('pagamento'); 
        $table->decimal('total', 10, 2);
        $table->string('status')->default('pendente');
        
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('pedidos');
    }
};
