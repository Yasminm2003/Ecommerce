<?php

/**
 * Script de Diagnóstico e Verificação de Imagens
 * Execute com: php diagnostic_images.php
 */

echo "\n╔════════════════════════════════════════════════════════════╗\n";
echo "║     DIAGNÓSTICO DE IMAGENS DO E-COMMERCE - RELATÓRIO       ║\n";
echo "╚════════════════════════════════════════════════════════════╝\n\n";

$publicStoragePath = __DIR__ . '/public/storage/produtos/';
$storageAppPath = __DIR__ . '/storage/app/public/produtos/';

// 1. Verificar Link Simbólico
echo "1️⃣  VERIFICANDO LINK SIMBÓLICO:\n";
echo "   Caminho esperado: public/storage\n";
if (is_link(__DIR__ . '/public/storage')) {
    $target = readlink(__DIR__ . '/public/storage');
    echo "   ✅ Link simbólico encontrado!\n";
    echo "   📍 Aponta para: $target\n";
} else {
    echo "   ⚠️  Link simbólico NÃO encontrado!\n";
    echo "   💡 Execute: php artisan storage:link\n";
}

// 2. Verificar diretórios
echo "\n2️⃣  VERIFICANDO DIRETÓRIOS:\n";
echo "   📁 storage/app/public/produtos/\n";
if (is_dir($storageAppPath)) {
    echo "      ✅ Existe\n";
    $count1 = count(glob($storageAppPath . '*'));
    echo "      📊 Arquivos: $count1\n";
} else {
    echo "      ❌ Não existe!\n";
}

echo "   📁 public/storage/produtos/\n";
if (is_dir($publicStoragePath)) {
    echo "      ✅ Existe\n";
    $count2 = count(glob($publicStoragePath . '*'));
    echo "      📊 Arquivos: $count2\n";
} else {
    echo "      ❌ Não existe!\n";
}

// 3. Verificar configuração .env
echo "\n3️⃣  VERIFICANDO CONFIGURAÇÃO (.env):\n";
$envFile = __DIR__ . '/.env';
if (file_exists($envFile)) {
    $content = file_get_contents($envFile);
    if (strpos($content, 'FILESYSTEM_DISK=public') !== false) {
        echo "   ✅ FILESYSTEM_DISK=public (CORRETO)\n";
    } elseif (strpos($content, 'FILESYSTEM_DISK=local') !== false) {
        echo "   ⚠️  FILESYSTEM_DISK=local (INCORRETO!)\n";
        echo "   💡 Altere para: FILESYSTEM_DISK=public\n";
    } else {
        echo "   ⚠️  FILESYSTEM_DISK não configurado\n";
    }
} else {
    echo "   ❌ Arquivo .env não encontrado!\n";
}

// 4. Verificar produtos no banco
echo "\n4️⃣  VERIFICANDO PRODUTOS NO BANCO DE DADOS:\n";
try {
    // Carregar a aplicação Laravel
    $app = require __DIR__ . '/bootstrap/app.php';
    $kernel = $app->make(\Illuminate\Contracts\Console\Kernel::class);
    $kernel->bootstrap();
    
    $produtos = \App\Models\Produto::all(['id', 'nome', 'imagem'])->toArray();
    
    echo "   Total de produtos: " . count($produtos) . "\n\n";
    
    $imagensOK = 0;
    $imagensErro = 0;
    
    foreach ($produtos as $p) {
        $caminhoCompleto = $publicStoragePath . basename($p['imagem']);
        $existe = file_exists($caminhoCompleto);
        
        $status = $existe ? '✅' : '❌';
        $imagensOK += $existe ? 1 : 0;
        $imagensErro += !$existe ? 1 : 0;
        
        $idPad = str_pad($p['id'], 2);
        $nomePad = str_pad(substr($p['nome'], 0, 30), 32);
        $imagemPad = substr($p['imagem'], 0, 40);
        
        echo "   [$idPad] $status $nomePad | $imagemPad\n";
    }
    
    echo "\n   📊 Resumo:\n";
    echo "      ✅ Imagens OK: $imagensOK\n";
    echo "      ❌ Imagens Faltando: $imagensErro\n";
    
} catch (Exception $e) {
    echo "   ⚠️  Não foi possível conectar ao banco de dados\n";
    echo "   Erro: " . $e->getMessage() . "\n";
}

// 5. Verificar permissões
echo "\n5️⃣  VERIFICANDO PERMISSÕES:\n";
$dirsTeste = [
    'storage/app/public' => __DIR__ . '/storage/app/public',
    'public/storage' => __DIR__ . '/public/storage',
    'public/storage/produtos' => $publicStoragePath,
];

foreach ($dirsTeste as $nome => $path) {
    if (is_dir($path)) {
        $perms = substr(sprintf('%o', fileperms($path)), -4);
        echo "   📁 $nome: $perms ";
        if (is_writable($path)) {
            echo "✅ (Gravável)\n";
        } else {
            echo "⚠️  (Não gravável)\n";
        }
    }
}

// 6. Teste de URL
echo "\n6️⃣  TESTANDO ACESSO VIA URL:\n";
echo "   URL base: http://localhost:8000/storage/\n";
echo "   URL produtos: http://localhost:8000/storage/produtos/\n";

// 7. Recomendações
echo "\n7️⃣  RECOMENDAÇÕES:\n";
if ($imagensErro > 0) {
    echo "   ⚠️  Existem imagens faltando!\n";
    echo "   💡 Execute para gerar imagens placeholder:\n";
    echo "      php generate_placeholder_images.php\n";
}

echo "   💡 Para adicionar imagens reais:\n";
echo "      1. Acesse o menu Admin no navegador\n";
echo "      2. Crie/edite um produto\n";
echo "      3. Upload da imagem será feito automaticamente\n";
echo "      4. A imagem será salva em: storage/app/public/produtos/\n";

echo "\n╚════════════════════════════════════════════════════════════╝\n";
echo "Relatório gerado em: " . date('d/m/Y H:i:s') . "\n\n";
?>
