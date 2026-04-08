import React, { useEffect, useState } from "react";
import {
  Container,
  Card,
  Navbar,
  Nav,
  Row,
  Col,
  Button,
  Carousel,
  Offcanvas,
  Dropdown
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Menu.css";

export default function Menu({ cart, setCart }) {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  const [produtos, setProdutos] = useState([]);
  const [produtosOriginais, setProdutosOriginais] = useState([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCart, setShowCart] = useState(false);

  // Aqui definimos os caminhos para o nosso backend Laravel
  const API_URL = "http://localhost:8000/api/produtos";
  const STORAGE_URL = "http://localhost:8000/storage/";

  // Deixa os valores no padrão de moeda brasileiro (R$)
  const formatarMoeda = (valor) => {
    return parseFloat(valor).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Busca os produtos assim que o componente é montado
  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        setProdutos(data);
        setProdutosOriginais(data);
      })
      .catch(() => console.log("Ops! Tivemos um problema ao carregar os produtos."));
  }, []);

  // Encerra a sessão limpando o token e os dados do usuário
  const handleLogout = async () => {
    if (token) {
      await fetch("http://localhost:8000/api/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
    }
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  // Filtra a lista de produtos com base no que o usuário digitou
  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setProdutos(produtosOriginais);
    } else {
      const resultados = produtosOriginais.filter((p) =>
        p.nome.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setProdutos(resultados);
    }
    setShowSidebar(false);
  };

  // Gerencia a adição de itens verificando se o produto já está no carrinho
  const addToCart = (produto) => {
    setCart((prev) => {
      const existe = prev.find((p) => p.id === produto.id);
      if (existe) {
        return prev.map((p) =>
          p.id === produto.id ? { ...p, qty: (p.qty || 1) + 1 } : p
        );
      }
      return [...prev, { ...produto, qty: 1 }];
    });
  };

  // Remove uma unidade do item ou deleta do carrinho se chegar a zero
  const removeFromCart = (id) => {
    setCart((prev) => {
      const existe = prev.find((p) => p.id === id);
      if (existe && existe.qty > 1) {
        return prev.map((p) =>
          p.id === id ? { ...p, qty: p.qty - 1 } : p
        );
      }
      return prev.filter((p) => p.id !== id);
    });
  };

  // Ícones SVG para dar um toque visual na barra lateral
  const icones = {
    pedidos: <svg className="me-3" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8l-2-2H5L3 8v10a2 2 0 002 2h14a2 2 0 002-2V8z"/><path d="M3 8h18"/><path d="M10 12l2 2 2-2"/></svg>,
    perfil: <svg className="me-3" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    ajuda: <svg className="me-3" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    contato: <svg className="me-3" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    sair: <svg className="me-2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
  };

  return (
    <div className="menu-page-wrapper">
      {/* Barra de navegação com efeito de transparência (Glassmorphism) */}
      <Navbar expand="lg" className="navbar-custom sticky-top shadow-sm">
        <Container>
          <Navbar.Brand onClick={() => navigate("/")} className="brand-logo" style={{ cursor: 'pointer' }}>
            Universo Tech 🚀
          </Navbar.Brand>

          <Nav className="ms-auto align-items-center gap-2">
            <Button className="btn-carrinho-pill" onClick={() => setShowCart(true)}>
              Carrinho {cart.reduce((sum, p) => sum + (p.qty || 0), 0)}
            </Button>

            {token ? (
              <Dropdown align="end">
                <Dropdown.Toggle className="btn-perfil-custom">
                  Olá, {user?.name?.split(' ')[0] || "Usuário"}
                </Dropdown.Toggle>
                <Dropdown.Menu className="dropdown-menu-custom shadow border-0">
                  <Dropdown.Item onClick={() => navigate("/comprados")}>Meus Pedidos</Dropdown.Item>
                  <Dropdown.Item onClick={() => navigate("/alterar")}>Perfil</Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item className="text-danger" onClick={handleLogout}>Sair</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <Button className="btn-azul" onClick={() => navigate("/login")}>Entrar</Button>
            )}

            <Button variant="light" className="btn-menu-hamburguer" onClick={() => setShowSidebar(true)}>
              ☰
            </Button>
          </Nav>
        </Container>
      </Navbar>

      <Container className="mt-5">
        <header className="hero-simple text-center mb-5">
          <h1 className="fw-bold display-5">Bem-vindo(a), {user?.name || "Visitante"}</h1>
          <p className="text-muted fs-5">Tecnologia de ponta selecionada para você.</p>
        </header>

        {/* Slides promocionais de destaque */}
        <Carousel className="promoCarousel mb-5" fade indicators={false}>
          <Carousel.Item>
            <div className="promoBanner banner-blue">
              <h2>Frete Grátis 🚚</h2>
              <p>Em todas as compras acima de R$ 200,00</p>
            </div>
          </Carousel.Item>
          <Carousel.Item>
            <div className="promoBanner banner-purple">
              <h2>Linha Gamer 15% OFF 🎮</h2>
              <p>Notebooks e periféricos com desconto especial</p>
            </div>
          </Carousel.Item>
        </Carousel>

        {/* Atalhos para facilitar a navegação por categorias */}
        <div className="categories-highlight mb-5">
          <h4 className="fw-bold mb-4 text-dark">Navegue por Categoria</h4>
          <Row className="g-3">
            {[
              { name: "Notebooks", icon: "💻", route: "/produtos/notebooks" },
              { name: "Celulares", icon: "📱", route: "/produtos/celulares" },
              { name: "Monitores", icon: "🖥️", route: "/produtos/monitores" },
              { name: "Acessórios", icon: "🎧", route: "/produtos/perifericos" }
            ].map((cat) => (
              <Col xs={6} md={3} key={cat.name}>
                <Button 
                  variant="light" 
                  className="category-pill-btn w-100 shadow-sm"
                  onClick={() => navigate(cat.route)}
                >
                  <span className="category-icon">{cat.icon}</span> {cat.name}
                </Button>
              </Col>
            ))}
          </Row>
        </div>

        {/* Grade de exibição dos produtos carregados do banco */}
        <h4 className="fw-bold mb-4 text-dark">Destaques da Semana</h4>
        <Row className="g-4">
          {produtos.map((p) => (
            <Col lg={4} md={6} sm={12} key={p.id}>
              <Card className="card-produto-clean h-100 shadow-sm border-0">
                <div className="card-img-wrapper">
                  <span className="badge-tech novidade">Novo</span>
                  {p.imagem && (
                    <Card.Img
                      variant="top"
                      src={`${STORAGE_URL}${p.imagem}`}
                      alt={p.nome}
                      style={{ height: '250px', objectFit: 'cover' }}
                    />
                  )}
                </div>
                <Card.Body className="d-flex flex-column">
                  <Card.Title className="fw-bold text-dark">{p.nome}</Card.Title>
                  <Card.Text className="text-muted small">
                    {(p.descricao || "").substring(0, 80)}...
                  </Card.Text>
                  <div className="mt-auto pt-3 d-flex justify-content-between align-items-center">
                    <span className="price-tag fw-bold text-primary fs-5">
                      {formatarMoeda(p.preco)}
                    </span>
                    <Button className="btn-add-cart" onClick={() => addToCart(p)}>
                      + Adicionar
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      <footer className="footer-mini mt-5 py-5 text-center bg-light">
        <Container>
          <p className="text-muted mb-1">© 2024 Universo Tech. Todos os direitos reservados.</p>
          <small className="text-secondary">Qualidade e confiança em tecnologia.</small>
        </Container>
      </footer>

      {/* Gaveta lateral (Offcanvas) para visualização do carrinho */}
      <Offcanvas show={showCart} onHide={() => setShowCart(false)} placement="end" className="offcanvas-custom border-0 shadow">
        <Offcanvas.Header closeButton>
          <Offcanvas.Title className="fw-bold">Seu Carrinho</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {cart.length === 0 ? (
            <div className="text-center mt-5">
              <p className="text-muted">Seu carrinho está vazio.</p>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div key={item.id} className="cart-item-modern d-flex align-items-center mb-3 p-2 border rounded bg-white shadow-sm">
                  <img 
                    src={`${STORAGE_URL}${item.imagem}`} 
                    alt={item.nome} 
                    style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }}
                    className="me-3"
                  />
                  <div className="cart-info flex-grow-1">
                    <h6 className="mb-0 fw-bold">{item.nome}</h6>
                    <p className="mb-1 text-muted small">{formatarMoeda(item.preco)}</p>
                    <div className="cart-qty-control d-flex align-items-center gap-2">
                      <Button size="sm" variant="outline-secondary" onClick={() => removeFromCart(item.id)}>-</Button>
                      <span className="fw-bold">{item.qty}</span>
                      <Button size="sm" variant="outline-secondary" onClick={() => addToCart(item)}>+</Button>
                    </div>
                  </div>
                </div>
              ))}
              <div className="mt-4 border-top pt-3">
                <div className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total:</span>
                  <span className="text-primary">
                    {formatarMoeda(cart.reduce((sum, p) => sum + (parseFloat(p.preco) * p.qty), 0))}
                  </span>
                </div>
                <Button className="btn-azul w-100 mt-3 py-2 fw-bold shadow-sm" onClick={() => navigate("/checkout")}>
                  Finalizar Compra
                </Button>
              </div>
            </>
          )}
        </Offcanvas.Body>
      </Offcanvas>

      {/* Menu principal lateral com ferramentas de busca e links de conta */}
      <Offcanvas show={showSidebar} onHide={() => setShowSidebar(false)} placement="start" className="offcanvas-custom border-0 shadow">
        <Offcanvas.Header closeButton className="border-bottom mx-2">
          <Offcanvas.Title className="fw-bold text-dark">Navegação</Offcanvas.Title>
        </Offcanvas.Header>
        
        <Offcanvas.Body className="p-4">
          {/* Seção dedicada à busca de produtos por nome */}
          <div className="search-section mb-5">
            <label className="small fw-bold text-uppercase text-muted mb-2 d-block" style={{ letterSpacing: '1px' }}>
              Encontrar produtos
            </label>
            <div className="position-relative">
              <input 
                type="text" 
                className="form-control border-0 bg-light py-3 px-3 shadow-sm mb-2" 
                placeholder="O que você procura?" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ borderRadius: '12px' }}
              />
              <Button 
                variant="primary" 
                className="w-100 fw-bold shadow-sm py-2" 
                onClick={handleSearch}
                style={{ borderRadius: '12px' }}
              >
                Buscar Agora
              </Button>
            </div>
          </div>

          <div className="menu-groups">
            {/* Atalhos para o perfil e histórico do usuário */}
            <section className="mb-4">
              <label className="small fw-bold text-uppercase text-muted mb-3 d-block" style={{ letterSpacing: '1px' }}>
                Minha Área
              </label>
              <div className="d-grid gap-2">
                <Button variant="light" className="sidebar-link-btn" onClick={() => { navigate("/comprados"); setShowSidebar(false); }}>
                  <span className="text-primary">{icones.pedidos}</span>
                  Meus Pedidos
                </Button>
                <Button variant="light" className="sidebar-link-btn" onClick={() => { navigate("/alterar"); setShowSidebar(false); }}>
                  <span className="text-primary">{icones.perfil}</span>
                  Perfil e Segurança
                </Button>
              </div>
            </section>

            {/* Links úteis para dúvidas e suporte técnico */}
            <section className="mb-4">
              <label className="small fw-bold text-uppercase text-muted mb-3 d-block" style={{ letterSpacing: '1px' }}>
                Suporte
              </label>
              <div className="d-grid gap-2">
                <Button variant="light" className="sidebar-link-btn" onClick={() => { navigate("/ajuda"); setShowSidebar(false); }}>
                  <span className="text-primary">{icones.ajuda}</span>
                  Perguntas Frequentes
                </Button>
                <Button variant="light" className="sidebar-link-btn" onClick={() => { navigate("/contato"); setShowSidebar(false); }}>
                  <span className="text-primary">{icones.contato}</span>
                  Atendimento ao Cliente
                </Button>
              </div>
            </section>
          </div>

          {/* Opção para encerrar a sessão de forma segura */}
          {token && (
            <div className="mt-5 pt-4 border-top">
              <Button 
                variant="outline-danger" 
                className="w-100 border-0 fw-bold d-flex align-items-center justify-content-center" 
                onClick={handleLogout}
                style={{ borderRadius: '12px', padding: '12px' }}
              >
                {icones.sair}
                Sair da Conta
              </Button>
            </div>
          )}
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
}