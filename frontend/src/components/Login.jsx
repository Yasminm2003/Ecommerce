import React, { useState } from "react";
import { Form, Button, Card, Container, Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Login.css";

// Centralizando a URL para facilitar mudanças de ambiente
const API_URL = "http://127.0.0.1:8000/api/login";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json" 
        },
        body: JSON.stringify({ email, password: senha }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // Validação de permissão em modo Admin
        if (isAdminMode && data.user.adm !== "admin") {
          setMessage({ text: "❌ Acesso negado. Esta conta não possui privilégios de administrador.", type: "danger" });
          setLoading(false);
          return;
        }

        setMessage({ text: "✅ Login realizado! Redirecionando...", type: "success" });
        
        // Armazenamento seguro
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);

        setTimeout(() => {
          navigate(data.user.adm === "admin" ? "/admin" : "/menu");
        }, 1200);
      } else {
        setMessage({ text: "❌ Credenciais inválidas. Verifique seu e-mail e senha.", type: "danger" });
      }
    } catch (error) {
      setMessage({ text: "❌ Não foi possível conectar ao servidor. Verifique sua conexão.", type: "danger" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-wrapper">
      <Container className="d-flex justify-content-center align-items-center min-vh-100">
        <Card className={`login-card-clean p-4 shadow-lg border-0 ${isAdminMode ? 'border-top-admin' : ''}`}>
          <Card.Body>
            <div className="text-center mb-4">
              <h2 className="brand-logo-login mb-2" onClick={() => navigate("/")} style={{ cursor: 'pointer' }}>
                Universo Tech 🚀
              </h2>
              <p className="text-muted small px-3">
                {isAdminMode 
                  ? "Acesso Restrito: Painel Administrativo" 
                  : "Entre para explorar o melhor da tecnologia"}
              </p>
            </div>

            <Form onSubmit={handleLogin}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold small">E-mail</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="py-2"
                  required
                  disabled={loading}
                />
              </Form.Group>

              <Form.Group className="mb-4">
                <Form.Label className="fw-bold small">Senha</Form.Label>
                <Form.Control
                  type="password"
                  placeholder="••••••••"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="py-2"
                  required
                  disabled={loading}
                />
              </Form.Group>

              <Button 
                type="submit" 
                variant={isAdminMode ? "dark" : "primary"}
                className="w-100 py-2 fw-bold shadow-sm"
                disabled={loading}
              >
                {loading ? (
                  <Spinner animation="border" size="sm" />
                ) : (
                  isAdminMode ? "Entrar como Admin" : "Acessar Conta"
                )}
              </Button>
            </Form>

            {message.text && (
              <Alert variant={message.type} className="mt-3 text-center small border-0 shadow-sm">
                {message.text}
              </Alert>
            )}

            <div className="text-center mt-4">
              <button 
                className="btn btn-link btn-sm text-decoration-none text-secondary w-100 mb-2" 
                onClick={() => {
                  setIsAdminMode(!isAdminMode);
                  setMessage({ text: "", type: "" }); // Limpa erros ao trocar de modo
                }}
              >
                {isAdminMode ? "← Voltar para Login de Cliente" : "Acesso Administrativo"}
              </button>

              {!isAdminMode && (
                <div className="mt-2 pt-2 border-top">
                  <span className="text-muted small">Novo por aqui? </span>
                  <button 
                    className="btn btn-link btn-sm p-0 fw-bold text-decoration-none" 
                    onClick={() => navigate("/cadastro")}
                  >
                    Crie sua conta
                  </button>
                </div>
              )}
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}