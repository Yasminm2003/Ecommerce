import React, { useState } from "react";
import { Container, Form, Button, Alert, Card, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function Cadastro() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mensagem, setMensagem] = useState("");
  const navigate = useNavigate();

  const inputStyle = {
    backgroundColor: "#f0f2f5",
    borderColor: "#e3e6ea",
    borderRadius: "10px",
    padding: "0.8rem 1rem",
    fontSize: "0.95rem"
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMensagem("");

    // Validação de segurança básica antes de disparar a requisição
    if (password !== confirmPassword) {
      setMensagem("❌ As senhas não coincidem!");
      return;
    }

    try {
      const res = await fetch("http://localhost:8000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (res.ok) {
        setMensagem("✅ Conta criada com sucesso!");
        // Delay estratégico para o usuário ler o feedback de sucesso antes do redirect
        setTimeout(() => navigate("/login"), 2000); 
      } else {
        const data = await res.json();
        setMensagem(`❌ ${data.message || "Erro ao criar conta"}`);
      }
    } catch {
      setMensagem("❌ Erro de conexão com o servidor");
    }
  };

  return (
    <Container className="d-flex justify-content-center align-items-center min-vh-100 bg-white">
      <Card className="shadow-lg p-5 border-0" style={{ maxWidth: "700px", width: "100%", borderRadius: "20px" }}>
        <Card.Body>
          <h2 className="text-center fw-bold mb-2">Criar Conta</h2>
          <p className="text-center text-muted mb-4">Rápido, simples e seguro.</p>
          
          {mensagem && (
            <Alert variant={mensagem.includes("✅") ? "success" : "danger"} className="text-center small py-2">
              {mensagem}
            </Alert>
          )}

          <Form onSubmit={handleRegister}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold small text-secondary">Nome Completo</Form.Label>
                  <Form.Control
                    placeholder="Seu nome"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={inputStyle}
                    className="shadow-none"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold small text-secondary">E-mail</Form.Label>
                  <Form.Control
                    type="email"
                    placeholder="email@exemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={inputStyle}
                    className="shadow-none"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-4">
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold small text-secondary">Senha</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Crie uma senha"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={inputStyle}
                    className="shadow-none"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-semibold small text-secondary">Repetir Senha</Form.Label>
                  <Form.Control
                    type="password"
                    placeholder="Confirme a senha"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={inputStyle}
                    className="shadow-none"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Button 
              type="submit" 
              variant="primary" 
              className="w-100 fw-bold py-3 shadow-sm mb-3"
              style={{ backgroundColor: "#1D6DFA", borderColor: "#1D6DFA", borderRadius: "10px" }}
            >
              Finalizar Cadastro
            </Button>

            <div className="text-center">
              <Button 
                variant="link" 
                className="text-decoration-none fw-bold small" 
                style={{ color: "#1D6DFA" }}
                onClick={() => navigate("/login")} 
              >
                Já tem uma conta? Faça login
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}