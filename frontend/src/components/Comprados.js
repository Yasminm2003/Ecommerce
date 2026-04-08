import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Alert, Spinner, Form, InputGroup, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Comprados.css";

// Centralizando a URL do storage para facilitar mudanças de ambiente (dev/prod)
const BASE_STORAGE_URL = "http://localhost:8000/storage/";

export default function Comprados({ cart, setCart }) {
  const [comprados, setComprados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  /**
   * Helper para tratar caminhos de imagem vindos do Laravel.
   * Remove prefixos redundantes e garante um fallback caso a imagem falhe.
   */
  const formatarImagem = (caminho) => {
    if (!caminho) return "https://via.placeholder.com/300x200?text=Sem+Foto";
    if (caminho.startsWith('http')) return caminho;
    
    // Limpeza de paths comuns do filesystem do Laravel
    const pathLimpo = caminho.replace(/^public\//, "").replace(/^storage\//, "").replace(/^\//, "");
    return `${BASE_STORAGE_URL}${pathLimpo}`;
  };

  useEffect(() => {
    // Bloqueio de segurança: se não houver token, nem tentamos o fetch
    if (!token) {
      setLoading(false);
      return;
    }

    fetch("http://localhost:8000/api/pedidos", {
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Bearer ${token}`,
      },
    })
      .then((res) => {
        // Tratamento de sessão expirada: limpa o lixo do localStorage e redireciona
        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          throw new Error("Sessão expirada");
        }
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) return;

        /**
         * Lógica de Agrupamento:
         * Como um pedido pode ter vários itens, criamos um mapa para consolidar 
         * produtos repetidos e facilitar a visualização histórica do usuário.
         */
        const mapaProdutos = {};
        data.forEach((pedido) => {
          if (pedido.items && Array.isArray(pedido.items)) {
            pedido.items.forEach((item) => {
              const id = item.produto_id;
              if (mapaProdutos[id]) {
                mapaProdutos[id].quantidade += item.quantidade;
              } else {
                mapaProdutos[id] = {
                  id: id,
                  nome: item.nome,
                  descricao: item.descricao || "Sem descrição disponível.",
                  preco: item.preco,
                  imagem: item.imagem || item.foto, 
                  quantidade: item.quantidade,
                  data_pedido: pedido.created_at,
                  status: pedido.status || "Pendente",
                };
              }
            });
          }
        });
        setComprados(Object.values(mapaProdutos));
      })
      .catch((err) => console.error("Falha na comunicação com a API:", err))
      .finally(() => setLoading(false));
  }, [token, navigate]);

  /**
   * Gerencia a adição rápida ao carrinho.
   * Se o item já existe, apenas incrementamos a contagem para não poluir a lista.
   */
  const comprarNovamente = (produto) => {
    setCart((prev) => {
      const existe = prev.find((p) => p.id === produto.id);
      if (existe) {
        return prev.map((p) => p.id === produto.id ? { ...p, qty: (p.qty || 1) + 1 } : p);
      }
      return [...prev, { ...produto, qty: 1 }];
    });
    
    // Feedback visual rápido para o usuário
    setMessage(`✅ ${produto.nome} adicionado ao carrinho!`);
    setTimeout(() => setMessage(""), 3000);
  };

  // Filtro dinâmico baseado no input de busca
  const produtosFiltrados = comprados.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  /**
   * Helper visual para badges de status. 
   * Transforma strings em cores semânticas do Bootstrap.
   */
  const getStatusColor = (status) => {
    const s = status?.toLowerCase();
    if (s === 'entregue' || s === 'concluído') return 'success';
    if (s === 'cancelado') return 'danger';
    return 'warning';
  };

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" variant="primary" role="status" />
      </Container>
    );
  }

  return (
    <div className="comprados-wrapper min-vh-100">
      <Container className="py-5">
        
        {/* Header: Design focado em UX com busca integrada */}
        <Row className="mb-5 g-4 align-items-center">
          <Col md={7}>
            <h2 className="header-title fw-bold">Minhas Compras</h2>
            <Button 
              className="btn-voltar-topo shadow-sm mt-2"
              onClick={() => navigate("/menu")}
            >
              ← Voltar ao Menu
            </Button>
          </Col>
          <Col md={5}>
            <InputGroup className="search-group-tech">
              <InputGroup.Text className="bg-white border-0 ps-3">🔍</InputGroup.Text>
              <Form.Control
                placeholder="Pesquisar nos seus pedidos..."
                className="border-0 py-2 shadow-none"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </InputGroup>
          </Col>
        </Row>

        {message && (
          <Alert variant="success" className="text-center shadow-sm border-0 rounded-4 mb-4">
            {message}
          </Alert>
        )}

        {/* State: Lista Vazia */}
        {produtosFiltrados.length === 0 ? (
          <div className="text-center py-5 bg-white rounded-5 shadow-sm">
            <div className="mb-3" style={{ fontSize: "3.5rem" }}>📦</div>
            <h4 className="text-muted">Parece que você ainda não fez nenhum pedido.</h4>
            <Button variant="primary" className="mt-3 rounded-pill px-4" onClick={() => navigate("/menu")}>
              Explorar a Loja
            </Button>
          </div>
        ) : (
          /* Grid de Cards: Implementação das classes do seu CSS */
          <Row className="g-4">
            {produtosFiltrados.map((p) => (
              <Col lg={4} md={6} key={p.id}>
                <Card className="h-100 card-pedido border-0 shadow-sm">
                  {/* Container da Imagem com efeito Zoom e Badge de Data */}
                  <div className="card-img-container">
                    <Card.Img
                      variant="top"
                      src={formatarImagem(p.imagem)}
                      className="img-zoom"
                      onError={(e) => { e.target.src = "https://via.placeholder.com/300x200?text=Indisponível"; }}
                    />
                    <div className="overlay-data">
                      {new Date(p.data_pedido).toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                  
                  <Card.Body className="d-flex flex-column p-4">
                    {/* Status do Pedido */}
                    <Badge bg={getStatusColor(p.status)} className="mb-3 align-self-start px-3 py-2 text-uppercase fw-bold">
                      {p.status}
                    </Badge>

                    <Card.Title className="product-title fw-bold mb-2">{p.nome}</Card.Title>
                    
                    <Card.Text className="text-muted small mb-4">
                      {p.descricao.length > 85 ? `${p.descricao.substring(0, 85)}...` : p.descricao}
                    </Card.Text>
                    
                    {/* Footer do Card: Preço total por quantidade */}
                    <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                      <div className="price-tag">
                        R$ {(parseFloat(p.preco) * p.quantidade).toFixed(2)}
                      </div>
                      <Badge bg="light" text="dark" className="border px-2 py-2">
                         {p.quantidade} un.
                      </Badge>
                    </div>

                    <Button 
                      className="btn-comprar mt-3 w-100 py-2 fw-bold" 
                      onClick={() => comprarNovamente(p)}
                    >
                      🔄 Comprar Novamente
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
}