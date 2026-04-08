import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button, Alert, Spinner, Form, InputGroup, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Comprados.css";

// Configuração centralizada para facilitar a troca de ambiente (dev/produção)
const BASE_STORAGE_URL = "http://localhost:8000/storage/";

export default function Comprados({ cart, setCart }) {
  const [comprados, setComprados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [busca, setBusca] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  /**
   * Helper para sanitizar URLs de imagem.
   * Evita problemas comuns como barras duplicadas ou prefixos 'public/storage' misturados.
   */
  const formatarImagem = (caminho) => {
    if (!caminho) return "https://via.placeholder.com/300x200?text=Sem+Foto";
    if (caminho.startsWith('http')) return caminho;

    const pathLimpo = caminho
      .replace(/^public\//, "")
      .replace(/^storage\//, "")
      .replace(/^\//, "");
      
    return `${BASE_STORAGE_URL}${pathLimpo}`;
  };

  useEffect(() => {
    // Redireciona usuários não autenticados antes mesmo de tentar a API
    if (!token) {
      setComprados([]);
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
        // Se o token expirou no servidor, limpamos o local e mandamos para o login
        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/login");
          throw new Error("Sessão expirada");
        }
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) {
          setComprados([]);
          return;
        }

        /**
         * Lógica de Agrupamento:
         * Como um usuário pode ter comprado o mesmo item em pedidos diferentes,
         * usamos um mapa para consolidar as quantidades e mostrar um histórico limpo.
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
      .catch((err) => {
        console.error("Falha ao sincronizar pedidos:", err);
        setComprados([]);
      })
      .finally(() => setLoading(false));
  }, [token, navigate]);

  /**
   * Adiciona o produto de volta ao carrinho global.
   * Se o item já estiver lá, incrementamos apenas a quantidade.
   */
  const comprarNovamente = (produto) => {
    setCart((prev) => {
      const existe = prev.find((p) => p.id === produto.id);
      if (existe) {
        return prev.map((p) =>
          p.id === produto.id ? { ...p, qty: (p.qty || 1) + 1 } : p
        );
      }
      return [...prev, { ...produto, qty: 1 }];
    });
    
    // Feedback visual temporário
    setMessage(`✅ ${produto.nome} adicionado ao carrinho!`);
    setTimeout(() => setMessage(""), 3000);
  };

  const produtosFiltrados = comprados.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  /**
   * Traduz o status do backend para cores semânticas do Bootstrap.
   */
  const getStatusColor = (status) => {
    const s = status?.toLowerCase();
    if (s === 'entregue' || s === 'concluído') return 'success';
    if (s === 'cancelado' || s === 'estornado') return 'danger';
    if (s === 'enviado' || s === 'em trânsito') return 'info';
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
    <div className="comprados-wrapper bg-light min-vh-100">
      <Container className="py-5">
        
        {/* Header com busca integrada e navegação de retorno */}
        <Row className="align-items-center mb-5">
          <Col md={6} className="d-flex align-items-center">
            <Button variant="outline-dark" className="rounded-circle me-3" onClick={() => navigate(-1)}>
              ←
            </Button>
            <h2 className="fw-bold mb-0">Minhas Compras</h2>
          </Col>
          <Col md={6}>
            <InputGroup className="shadow-sm rounded overflow-hidden">
              <InputGroup.Text className="bg-white border-end-0">🔍</InputGroup.Text>
              <Form.Control
                placeholder="Pesquisar entre seus pedidos..."
                className="border-start-0 py-2 shadow-none"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </InputGroup>
          </Col>
        </Row>

        {message && <Alert variant="success" className="text-center shadow-sm border-0">{message}</Alert>}

        {/* Empty State: Tratamento para quando não há resultados */}
        {produtosFiltrados.length === 0 ? (
          <div className="text-center py-5">
            <div className="mb-3" style={{ fontSize: "3rem" }}>📦</div>
            <h4 className="text-muted">
              {busca ? "Nenhum produto encontrado para sua busca." : "Sua lista de pedidos está vazia."}
            </h4>
          </div>
        ) : (
          <Row className="g-4">
            {produtosFiltrados.map((p) => (
              <Col lg={4} md={6} key={p.id}>
                <Card className="h-100 border-0 shadow-sm rounded-4 overflow-hidden card-pedido">
                  {/* Container da Imagem: Aspect ratio fixo para evitar quebra de layout */}
                  <div style={{ height: "200px", overflow: "hidden", position: "relative", backgroundColor: "#f8f9fa" }}>
                    <Card.Img
                      variant="top"
                      src={formatarImagem(p.imagem)}
                      style={{ objectFit: "contain", height: "100%", width: "100%", padding: "10px" }}
                      onError={(e) => { e.target.src = "https://via.placeholder.com/300x200?text=Imagem+Indisponível"; }}
                    />
                    
                    {/* Badges flutuantes: Status e Data da compra */}
                    <div className="position-absolute top-0 start-0 m-2">
                      <Badge bg={getStatusColor(p.status)} className="shadow-sm px-3 py-2 text-uppercase fw-bold" style={{ fontSize: '0.7rem' }}>
                        {p.status}
                      </Badge>
                    </div>

                    <div className="position-absolute top-0 end-0 m-2 bg-dark text-white px-2 py-1 rounded small opacity-75" style={{ fontSize: '0.75rem' }}>
                      {new Date(p.data_pedido).toLocaleDateString("pt-BR")}
                    </div>
                  </div>
                  
                  <Card.Body className="d-flex flex-column p-4">
                    <Card.Title className="fw-bold mb-2">{p.nome}</Card.Title>
                    <Card.Text className="text-muted small flex-grow-1">
                      {p.descricao.length > 85 ? p.descricao.substring(0, 85) + "..." : p.descricao}
                    </Card.Text>
                    
                    {/* Footer do Card: Detalhes financeiros e de quantidade */}
                    <div className="d-flex justify-content-between align-items-end mt-3 pt-3 border-top">
                      <div>
                        <span className="d-block text-muted small">Valor pago</span>
                        <span className="fs-5 fw-bold text-primary">R$ {(parseFloat(p.preco) * p.quantidade).toFixed(2)}</span>
                      </div>
                      <Badge bg="light" text="dark" className="border px-2 py-2">
                         {p.quantidade} {p.quantidade > 1 ? 'unidades' : 'unidade'}
                      </Badge>
                    </div>

                    <Button 
                      variant="primary" 
                      className="mt-4 py-2 fw-bold rounded-pill shadow-sm btn-comprar" 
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