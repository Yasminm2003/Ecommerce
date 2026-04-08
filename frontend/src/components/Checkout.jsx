import React, { useState } from "react";
import { Form, Button, Card, Container, Row, Col, ListGroup, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";

// Configuração da URL do Servidor - Garante que o React saiba onde buscar o arquivo físico
const BASE_STORAGE_URL = "http://localhost:8000/storage/";

export default function Checkout({ cart, clearCart }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    nome_cliente: "",
    email: "",
    telefone: "",
    rua: "",
    numero: "",
    cidade: "", 
    cep: "",
    pagamento: "pix"
  });
  const [message, setMessage] = useState("");
  const [variant, setVariant] = useState("success");

  // FUNÇÃO DE FORMATAÇÃO BLINDADA
  const formatarImagem = (caminho) => {
    if (!caminho) return "https://via.placeholder.com/150?text=Sem+Foto";
    
    // Se o banco já salvou a URL completa, não mexe
    if (caminho.startsWith('http')) return caminho;

    // Remove prefixos que o Laravel às vezes coloca e que quebram o link no React
    const pathLimpo = caminho.replace(/^(public\/|storage\/|\/)/, "");
    
    return `${BASE_STORAGE_URL}${pathLimpo}`;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const total = cart.reduce((sum, p) => sum + p.qty * parseFloat(p.preco), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      setVariant("danger");
      setMessage("❌ Seu carrinho está vazio!");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setVariant("danger");
      setMessage("❌ Sessão expirada. Faça login para finalizar.");
      setTimeout(() => navigate("/login"), 2000);
      return;
    }

    setLoading(true);
    setMessage("");

    const order = {
      ...form,
      total,
      items: cart.map((p) => ({
        produto_id: p.id,
        nome: p.nome,
        preco: p.preco,
        quantidade: p.qty,
        imagem: p.imagem || p.foto 
      }))
    };

    try {
      const res = await fetch("http://localhost:8000/api/pedidos", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify(order)
      });

      const data = await res.json();

      if (res.ok) {
        setVariant("success");
        setMessage("✅ Pedido realizado com sucesso!");
        clearCart();
        setTimeout(() => {
          navigate("/success", { 
            state: { pedidoId: data.pedido_id, cliente: form.nome_cliente } 
          });
        }, 1500);
      } else {
        setVariant("danger");
        const errorDetail = data.errors ? Object.values(data.errors)[0][0] : data.message;
        setMessage(`❌ ${errorDetail || "Erro ao criar pedido"}`);
      }
    } catch (error) {
      setVariant("danger");
      setMessage("❌ Falha na conexão com o servidor");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-wrapper bg-light min-vh-100">
      <Container className="py-4">
        <Card className="checkout-card shadow-sm border-0 mx-auto" style={{ maxWidth: "600px", borderRadius: "15px" }}>
          <Card.Body className="p-4">
            <div className="text-center mb-3">
              <h4 className="fw-bold text-primary">Universo Tech 🚀</h4>
              <p className="small text-muted">Finalize sua compra</p>
            </div>

            {/* RESUMO DA COMPRA COM IMAGENS */}
            <div className="bg-white border rounded-3 p-3 mb-4 shadow-sm">
              <h6 className="fw-bold small mb-3 text-uppercase text-muted border-bottom pb-2">Seus Itens</h6>
              {cart.length === 0 ? (
                <p className="small text-center mb-0 text-muted">Carrinho vazio</p>
              ) : (
                <ListGroup variant="flush">
                  {cart.map((item) => (
                    <ListGroup.Item key={item.id} className="d-flex align-items-center px-0 py-2 small border-0 border-bottom">
                      
                      <div className="me-3" style={{ width: "50px", height: "50px", minWidth: "50px" }}>
                        <img 
                          src={formatarImagem(item.imagem || item.foto || item.image)} 
                          alt={item.nome} 
                          className="img-fluid shadow-sm"
                          style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px", border: "1px solid #eee" }}
                          onError={(e) => { e.target.src = "https://via.placeholder.com/50?text=?" }}
                        />
                      </div>

                      <div className="flex-grow-1">
                        <span className="d-block fw-bold text-dark">{item.nome}</span>
                        <span className="text-muted small">{item.qty} un. x R$ {parseFloat(item.preco).toFixed(2)}</span>
                      </div>
                      
                      <span className="fw-bold text-primary">
                        R$ {(item.qty * parseFloat(item.preco)).toFixed(2)}
                      </span>
                    </ListGroup.Item>
                  ))}
                  
                  <div className="d-flex justify-content-between mt-3 pt-2 fw-bold fs-5 border-top">
                    <span>Total</span>
                    <span className="text-primary">R$ {total.toFixed(2)}</span>
                  </div>
                </ListGroup>
              )}
            </div>

            {/* FORMULÁRIO DE ENVIO */}
            <Form onSubmit={handleSubmit}>
              <h6 className="fw-bold small mb-3 text-uppercase text-muted">Dados de Entrega</h6>
              
              <Row className="g-2">
                <Col md={7}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-bold mb-1">Nome</Form.Label>
                    <Form.Control size="sm" name="nome_cliente" placeholder="Nome completo" onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-bold mb-1">Telefone</Form.Label>
                    <Form.Control size="sm" name="telefone" placeholder="(00) 00000-0000" onChange={handleChange} required />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-2">
                <Form.Label className="small fw-bold mb-1">Email</Form.Label>
                <Form.Control size="sm" name="email" type="email" placeholder="seu@email.com" onChange={handleChange} required />
              </Form.Group>

              <Row className="g-2">
                <Col md={8}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-bold mb-1">Rua</Form.Label>
                    <Form.Control size="sm" name="rua" placeholder="Logradouro" onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-bold mb-1">Nº</Form.Label>
                    <Form.Control size="sm" name="numero" placeholder="123" onChange={handleChange} required />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="g-2">
                <Col md={7}>
                  <Form.Group className="mb-2">
                    <Form.Label className="small fw-bold mb-1">Cidade</Form.Label>
                    <Form.Control size="sm" name="cidade" placeholder="Cidade" onChange={handleChange} required />
                  </Form.Group>
                </Col>
                <Col md={5}>
                  <Form.Group className="mb-3">
                    <Form.Label className="small fw-bold mb-1">CEP</Form.Label>
                    <Form.Control size="sm" name="cep" placeholder="00000-000" onChange={handleChange} required />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-4">
                <Form.Label className="small fw-bold mb-1">Pagamento</Form.Label>
                <Form.Select size="sm" name="pagamento" onChange={handleChange}>
                  <option value="pix">Pix</option>
                  <option value="cartao">Cartão de Crédito</option>
                  <option value="boleto">Boleto</option>
                </Form.Select>
              </Form.Group>

              <div className="d-grid gap-2">
                <Button type="submit" variant="primary" className="fw-bold py-2 shadow-sm" disabled={loading}>
                  {loading ? "Processando..." : "Finalizar Pedido"}
                </Button>
                <Button variant="link" size="sm" className="text-decoration-none text-muted" onClick={() => navigate("/")}>
                  Voltar ao Menu
                </Button>
              </div>
            </Form>

            {message && (
              <Alert variant={variant} className="mt-3 py-2 small text-center border-0 shadow-sm">
                {message}
              </Alert>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}