import React, { useState } from "react";
import { Container, Row, Col, Card, Button, Badge, Spinner, Toast, ToastContainer } from "react-bootstrap";
import "./ProductGrid.css";

// Onde o React busca as imagens que o seu Laravel salvou. 
// Lembre-se: o Laravel salva em 'public/storage', mas o link de acesso pula o 'public'.
const BASE_STORAGE_URL = "http://localhost:8000/storage/";

// Esse pequeno componente cuida das descrições muito longas. 
// Ele evita que um card fique gigante e o outro pequeno, mantendo o grid elegante.
const RenderDescricao = ({ texto }) => {
  const [expandido, setExpandido] = useState(false);
  const limite = 120; // 120 caracteres é o "ponto doce" para não poluir o visual.

  // Se o banco de dados vier vazio, entregamos um texto padrão para o card não ficar "pelado".
  if (!texto) return <p className="text-muted small mb-4">Potência e desempenho para o seu setup tech.</p>;
  
  // Se o texto for curto, mostra direto. Se for longo, habilitamos o "Ler mais".
  if (texto.length <= limite) return <p className="text-muted small mb-4">{texto}</p>;

  return (
    <div className="mb-4">
      <p className="text-muted small mb-1">
        {expandido ? texto : `${texto.substring(0, limite)}...`}
      </p>
      {/* Botão sem frescura para expandir a explicação do produto */}
      <button
        onClick={() => setExpandido(!expandido)}
        className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
        style={{ fontSize: '0.75rem' }}
      >
        {expandido ? "Ler menos" : "Ler mais"}
      </button>
    </div>
  );
};

export default function ProductGrid({ titulo, produtos, addToCart, loading }) {
  // Estados para controlar o balãozinho (Toast) de "Produto Adicionado"
  const [showToast, setShowToast] = useState(false);
  const [ultimoProduto, setUltimoProduto] = useState("");

  // Transforma o número que vem do banco (ex: 5000) em dinheiro de verdade (R$ 5.000,00)
  const formatarMoeda = (valor) => {
    return parseFloat(valor).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  };

  // Aqui resolvemos o quebra-cabeça dos caminhos de imagem do Laravel
  const formatarImagem = (caminho) => {
    if (!caminho) return "https://via.placeholder.com/300x200?text=Sem+Foto";
    
    // Se a imagem já vier com um link completo (http...), a gente só usa.
    if (caminho.startsWith('http')) return caminho;
    
    // Removemos o 'public/' ou 'storage/' do início para não duplicar na URL final
    const pathLimpo = caminho.replace(/^public\//, "").replace(/^storage\//, "");
    return `${BASE_STORAGE_URL}${pathLimpo}`;
  };

  // Função que une o útil ao agradável: adiciona ao carrinho e avisa o usuário
  const handleAddToCart = (produto) => {
    addToCart(produto); // Ação real de colocar no carrinho
    setUltimoProduto(produto.nome); // Guarda o nome para o aviso
    setShowToast(true); // Dispara o Toast na tela
  };

  // Enquanto os dados estão viajando do backend para cá, mostramos um carregamento
  if (loading) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3 text-muted">Buscando as melhores ofertas em {titulo}...</p>
      </Container>
    );
  }

  // Caso a categoria esteja vazia (ex: sem notebooks cadastrados), damos um feedback claro
  if (!produtos || produtos.length === 0) {
    return (
      <Container className="py-5 text-center">
        <h2 className="category-title fw-bold mb-4">{titulo}</h2>
        <div className="p-5 bg-white rounded-5 shadow-sm border">
          <div className="mb-3" style={{ fontSize: "3rem" }}>📦</div>
          <h4 className="text-muted">Nenhum produto encontrado nesta categoria.</h4>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      {/* Cabeçalho da Categoria */}
      <div className="mb-5">
        <h2 className="category-title fw-bold">{titulo}</h2>
        <div className="title-underline"></div>
      </div>

      <Row className="g-4">
        {produtos.map((p) => (
          /* O 'd-flex' aqui na Coluna é o segredo para todos os cards terem o mesmo tamanho na linha */
          <Col lg={4} md={6} key={p.id} className="d-flex">
            <Card className="card-produto-tech border-0 shadow-sm w-100">
              <div className="img-container">
                <Card.Img
                  variant="top"
                  src={formatarImagem(p.imagem)}
                  className="img-fluid p-4"
                  // Plano B: se a imagem principal falhar, tentamos uma busca direta pelo nome do arquivo
                  onError={(e) => { 
                    if (!e.target.dataset.tried) {
                        e.target.dataset.tried = "true";
                        const nomeArquivo = p.imagem.split('/').pop();
                        e.target.src = `${BASE_STORAGE_URL}${nomeArquivo}`;
                    } else {
                        // Se nada funcionar, mostramos um placeholder de "Indisponível"
                        e.target.src = "https://via.placeholder.com/300x200?text=Indisponível"; 
                    }
                  }}
                />
                <Badge bg="primary" className="badge-novo">NOVO</Badge>
              </div>

              <Card.Body className="d-flex flex-column p-4">
                <Card.Title className="fw-bold mb-2">{p.nome}</Card.Title>
                
                {/* Ocupa o espaço disponível para empurrar o preço e o botão sempre para a base do card */}
                <div className="desc-container">
                   <RenderDescricao texto={p.descricao} />
                </div>
                
                <div className="footer-card mt-auto d-flex justify-content-between align-items-center">
                  <h4 className="price-text mb-0 fw-bold">
                    {formatarMoeda(p.preco)}
                  </h4>
                  <Button 
                    variant="primary" 
                    className="btn-add-cart rounded-pill px-4"
                    onClick={() => handleAddToCart(p)} 
                  >
                    + Adicionar
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Gerenciador de notificações: aparece no canto inferior direito e some após 3 segundos */}
      <ToastContainer position="bottom-end" className="p-3" style={{ position: 'fixed', zIndex: 1050 }}>
        <Toast 
          onClose={() => setShowToast(false)} 
          show={showToast} 
          delay={3000} 
          autohide 
          className="border-0 shadow-lg"
          style={{ borderRadius: '12px', background: '#0d6efd', color: 'white' }}
        >
          <Toast.Body className="d-flex align-items-center p-3">
            <span style={{ fontSize: '1.2rem', marginRight: '12px' }}>✅</span>
            <div>
              <strong className="d-block">Sucesso!</strong>
              <small>{ultimoProduto} foi para o seu carrinho.</small>
            </div>
          </Toast.Body>
        </Toast>
      </ToastContainer>
    </Container>
  );
}