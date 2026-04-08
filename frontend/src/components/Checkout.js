import React, { useState } from "react";
import { Form, Button, Card, Container, Row, Col, ListGroup, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";

// 1. URL base para buscar as fotos no seu Laravel (Ajuste se sua porta for diferente)
const BASE_STORAGE_URL = "http://localhost:8000/storage/";

export default function Checkout({ cart, clearCart }) {
  const navigate = useNavigate();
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
  const [loading, setLoading] = useState(false);

  // FUNÇÃO PARA MONTAR A URL DA IMAGEM CORRETAMENTE
  const formatarImagem = (caminho) => {
    if (!caminho) return "https://via.placeholder.com/150?text=Sem+Foto";
    if (caminho.startsWith('http')) return caminho;
    
    // Remove "public/" ou "/" do início caso o Laravel tenha enviado assim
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
      setMessage("❌ Você precisa estar logado para finalizar o pedido.");
      setTimeout(() => navigate("/login"), 2000);
      return;
    }

    setLoading(true);
    setMessage("");

    const order = {
      ...form,
      total: parseFloat(total.toFixed(2)),
      items: cart.map((p) => ({
        produto_id: p.id,
        nome: p.nome,
        preco: parseFloat(p.preco),
        quantidade: parseInt(p.qty),
        imagem: p.imagem || p.foto // Envia o caminho original para o banco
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
            state: { 
              pedidoId: data.pedido_id, 
              cliente: form.nome_cliente 
            } 
          });
        }, 1500);

      } else {
        setVariant("danger");
        if (res.status === 401) {
            setMessage("❌ Sessão expirada. Por favor, faça login novamente.");
            localStorage.removeItem("token");
            setTimeout(() => navigate("/login"), 2000);
        } else {
            setMessage(`❌ Erro: ${data.message || "Falha ao processar pedido"}`);
        }
      }
    } catch (error) {
      setVariant("danger");
      setMessage("❌ Falha na conexão com o servidor");
      console.error("Erro no fetch:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-wrapper">
      <Container className="py-5">
        <Card className="checkout-card shadow-lg p-4 mx-auto" style={{ maxWidth: "800px" }}>
          <Card.Body>
            <div className="text-center mb-4">
              <h2 className="brand-logo-checkout">Universo Tech 🚀</h2>
              <p className="text-muted">Finalize seu pedido e receba o melhor da tecnologia</p>
            </div>

            <h5 className="fw-bold mb-3">Resumo da Compra</h5>
            {cart.length === 0 ? (
              <Alert variant="info" className="text-center rounded-4">Seu carrinho está vazio.</Alert>
            ) : (
              <ListGroup className="mb-4 list-group-custom">
                {cart.map((item) => (
                  <ListGroup.Item key={item.id} className="d-flex justify-content-between align-items-center border-0 px-0">
                    <div className="d-flex align-items-center">
                      <img 
                        src={formatarImagem(item.imagem || item.foto)} 
                        alt={item.nome} 
                        style={{ width: "60px", height: "60px", objectFit: "cover", marginRight: "15px", borderRadius: "12px", border: "1px solid #eee" }} 
                        onError={(e) => { e.target.src = "https://via.placeholder.com/60?text=?" }}
                      />
                      <div className="d-flex flex-column">
                        <span className="fw-bold">{item.nome}</span>
                        <small className="text-muted">{item.qty}x R$ {parseFloat(item.preco).toFixed(2)}</small>
                      </div>
                    </div>
                    <span className="fw-bold" style={{ color: "#2563eb" }}>R$ {(item.qty * parseFloat(item.preco)).toFixed(2)}</span>
                  </ListGroup.Item>
                ))}
                <ListGroup.Item className="d-flex justify-content-between border-top mt-2 px-0 pt-3">
                  <span className="fs-5 fw-bold">Total</span>
                  <span className="fs-4 fw-800" style={{ color: "#2563eb" }}>R$ {total.toFixed(2)}</span>
                </ListGroup.Item>
              </ListGroup>
            )}

            <hr className="my-4 opacity-25" />

            <Form onSubmit={handleSubmit}>
              <h5 className="fw-bold mb-3">Dados de Entrega</h5>
              
              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold">Nome Completo</Form.Label>
                <Form.Control 
                  name="nome_cliente" 
                  className="input-custom" 
                  placeholder="Como no seu documento" 
                  onChange={handleChange} 
                  required 
                />
              </Form.Group>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Email</Form.Label>
                    <Form.Control 
                      name="email" 
                      type="email" 
                      className="input-custom" 
                      placeholder="seu@email.com" 
                      onChange={handleChange} 
                      required 
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Telefone</Form.Label>
                    <Form.Control 
                      name="telefone" 
                      className="input-custom" 
                      placeholder="(00) 00000-0000" 
                      onChange={handleChange} 
                      required 
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={8}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Rua</Form.Label>
                    <Form.Control 
                      name="rua" 
                      className="input-custom" 
                      placeholder="Av. ou Rua..." 
                      onChange={handleChange} 
                      required 
                    />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Número</Form.Label>
                    <Form.Control 
                      name="numero" 
                      className="input-custom" 
                      placeholder="123" 
                      onChange={handleChange} 
                      required 
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">Cidade</Form.Label>
                    <Form.Control 
                      name="cidade" 
                      className="input-custom" 
                      placeholder="Ex: São Paulo" 
                      onChange={handleChange} 
                      required 
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-semibold">CEP</Form.Label>
                    <Form.Control 
                      name="cep" 
                      className="input-custom" 
                      placeholder="00000-000" 
                      onChange={handleChange} 
                      required 
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-4">
                <Form.Label className="fw-semibold">Forma de Pagamento</Form.Label>
                <Form.Select name="pagamento" className="input-custom" onChange={handleChange}>
                  <option value="pix">Pix (Aprovação Instantânea)</option>
                  <option value="cartao">Cartão de Crédito</option>
                  <option value="boleto">Boleto</option>
                </Form.Select>
              </Form.Group>

              <Row className="g-2">
                <Col sm={6}>
                  <Button 
                    variant="light" 
                    className="w-100 fw-bold py-2 shadow-sm" 
                    style={{ borderRadius: "14px" }}
                    onClick={() => navigate("/")}
                  >
                    Voltar ao Menu
                  </Button>
                </Col>
                <Col sm={6}>
                  <Button type="submit" className="btn-confirmar-tech w-100" disabled={loading}>
                    {loading ? "Processando..." : "Confirmar Pedido"}
                  </Button>
                </Col>
              </Row>
            </Form>

            {message && (
              <Alert variant={variant} className="mt-4 text-center rounded-4 border-0 shadow-sm">
                {message}
              </Alert>
            )}
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}