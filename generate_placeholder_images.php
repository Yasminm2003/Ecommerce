<?php

/**
 * Script para gerar imagens SVG placeholder para os produtos
 * Execute com: php generate_placeholder_images.php
 */

$targetPath = __DIR__ . '/public/storage/produtos/';

// Garantir que a pasta existe
if (!is_dir($targetPath)) {
    mkdir($targetPath, 0755, true);
    echo "[✓] Pasta criada: $targetPath\n";
}

// Lista de imagens esperadas (baseado no ProdutoSeeder)
$imagensEsperadas = [
    'monitor.webp' => ['nome' => 'Monitor Gamer', 'cor' => '#007ACC'],
    'headseat-g-pro-3_2.png' => ['nome' => 'Headset', 'cor' => '#FF6B6B'],
    'teclado.png' => ['nome' => 'Teclado', 'cor' => '#4ECDC4'],
    'celulars.png' => ['nome' => 'Smartphone', 'cor' => '#45B7D1'],
    '1775271002_169544.png' => ['nome' => 'Notebook', 'cor' => '#96CEB4'],
];

// Função para criar SVG placeholder
function criarSVGPlaceholder($arquivo, $texto, $cor) {
    $width = 300;
    $height = 200;
    
    $svg = <<<SVG
<?xml version="1.0" encoding="UTF-8"?>
<svg width="$width" height="$height" xmlns="http://www.w3.org/2000/svg">
    <defs>
        <style>
            .background { fill: $cor; }
            .border { stroke: #333; stroke-width: 2; fill: none; }
            .text { font-family: Arial, sans-serif; font-size: 20px; fill: white; text-anchor: middle; font-weight: bold; }
            .icon { font-size: 60px; }
        </style>
    </defs>
    <rect class="background" x="0" y="0" width="$width" height="$height"/>
    <rect class="border" x="1" y="1" width="{$width}-2" height="{$height}-2"/>
    <text class="text icon" x="$width/2" y="80">🎮</text>
    <text class="text" x="$width/2" y="150">$texto</text>
</svg>
SVG;
    
    file_put_contents($arquivo, $svg);
}

// Função alternativa para copiar imagem teste
function criarImagemTeste($arquivo) {
    // Se a imagem já existe em outro local, copiar
    $fontes = [
        __DIR__ . '/frontend/public/logo192.png',
        __DIR__ . '/frontend/public/logo512.png',
    ];
    
    foreach ($fontes as $fonte) {
        if (file_exists($fonte)) {
            copy($fonte, $arquivo);
            return true;
        }
    }
    
    return false;
}

echo "Gerando imagens placeholder...\n";
$count = 0;

foreach ($imagensEsperadas as $arquivo => $dados) {
    $caminhoCompleto = $targetPath . $arquivo;
    
    if (!file_exists($caminhoCompleto)) {
        try {
            $ext = strtolower(pathinfo($arquivo, PATHINFO_EXTENSION));
            
            if ($ext === 'png') {
                // Tentar copiar uma imagem existente primeiro
                if (!criarImagemTeste($caminhoCompleto)) {
                    // Se falhar, criar SVG convertido para PNG
                    criarSVGPlaceholder($caminhoCompleto, $dados['nome'], $dados['cor']);
                }
            } else {
                // Para outros formatos, criar SVG
                criarSVGPlaceholder($caminhoCompleto, $dados['nome'], $dados['cor']);
            }
            
            echo "[✓] Criado: $arquivo\n";
            $count++;
        } catch (Exception $e) {
            echo "[✗] Erro ao criar $arquivo: " . $e->getMessage() . "\n";
        }
    } else {
        echo "[→] Já existe: $arquivo\n";
    }
}

echo "\n✓ Processo concluído! $count imagens foram criadas.\n";
echo "As imagens foram salvas em: $targetPath\n";

// Verificar e listar as imagens criadas
echo "\nImagens disponíveis:\n";
$arquivos = glob($targetPath . '*');
foreach ($arquivos as $arquivo) {
    $tamanho = filesize($arquivo);
    $nome = basename($arquivo);
    echo "  - $nome (" . number_format($tamanho / 1024, 2) . " KB)\n";
}
?>
