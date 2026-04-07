<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Produto;
use App\Models\Comentario;
use App\Models\Avaliacao;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class ProdutoSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Criando ou Localizando usuários de teste
        // ADICIONADO: Seu usuário de administração
        User::updateOrCreate(
            ['email' => 'yasmin@teste.com'],
            [
                'name' => 'Yasmin Admin',
                'password' => Hash::make('123456'),
                'is_admin' => true,
            ]
        );

        $user1 = User::firstOrCreate(['email' => 'joao@email.com'], ['name' => 'João', 'password' => Hash::make('123456')]);
        $user2 = User::firstOrCreate(['email' => 'maria@email.com'], ['name' => 'Maria', 'password' => Hash::make('123456')]);
        $user3 = User::firstOrCreate(['email' => 'carlos@email.com'], ['name' => 'Carlos', 'password' => Hash::make('123456')]);
        $user4 = User::firstOrCreate(['email' => 'ana@email.com'], ['name' => 'Ana', 'password' => Hash::make('123456')]);

        // 2. Produtos com os nomes de arquivos que você organizou na pasta
        
        $monitor = Produto::updateOrCreate(
            ['nome' => 'Monitor Gamer 144Hz'],
            [
                'descricao' => 'Painel IPS 1ms de resposta, resolução Full HD. Experiência fluida para jogos.',
                'preco' => 1290.00,
                'estoque' => 10,
                'imagem' => 'produtos/monitor.webp', 
            ]
        );

        $headset = Produto::updateOrCreate(
            ['nome' => 'Headset Gamer 7.1'],
            [
                'descricao' => 'Som surround imersivo e microfone com cancelamento de ruído.',
                'preco' => 380.00,
                'estoque' => 12,
                'imagem' => 'produtos/headseat-g-pro-3_2.png',
            ]
        );

        $teclado = Produto::updateOrCreate(
            ['nome' => 'Teclado Mecânico RGB'],
            [
                'descricao' => 'Switch Blue, layout ABNT2 com iluminação RGB customizável.',
                'preco' => 249.90,
                'estoque' => 20,
                'imagem' => 'produtos/teclado.png',
            ]
        );

        $smartphone = Produto::updateOrCreate(
            ['nome' => 'Smartphone Samsung S23'],
            [
                'descricao' => 'Câmera de 50MP, 128GB de memória e tela AMOLED 120Hz.',
                'preco' => 3200.00,
                'estoque' => 15,
                'imagem' => 'produtos/celulars.png',
            ]
        );

        $notebook = Produto::updateOrCreate(
            ['nome' => 'Notebook Dell Inspiron'],
            [
                'descricao' => 'Processador i7, 16GB RAM, SSD 512GB. Ideal para dev e multitarefa.',
                'preco' => 4500.00,
                'estoque' => 10,
                'imagem' => 'produtos/1775271002_169544.png', 
            ]
        );

        // 3. Relacionamentos (Comentários e Avaliações)

        Comentario::firstOrCreate([
            'produto_id' => $notebook->id,
            'usuario' => 'João',
            'texto' => 'Ótimo notebook, muito rápido para rodar o VS Code e Docker!'
        ]);

        Avaliacao::updateOrCreate(
            ['user_id' => $user3->id, 'produto_id' => $notebook->id],
            ['nota' => 5]
        );

        Comentario::firstOrCreate([
            'produto_id' => $monitor->id,
            'usuario' => 'Carlos',
            'texto' => 'A fluidez desse monitor de 144Hz é incrível para jogar.'
        ]);
    }
}