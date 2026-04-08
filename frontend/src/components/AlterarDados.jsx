import React, { useState } from "react";
import { Container, Form, Button, Card, Alert, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function AlterarDados() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const userOriginal = JSON.parse(localStorage.getItem("user")) || {};

  const [form, setForm] = useState({
    name: userOriginal?.name || "",
    email: userOriginal?.email || "",
    telefone: userOriginal?.telefone || "",
    senha_atual: "",
    senha: ""
  });

  const [message, setMessage] = useState("");
  const [variant, setVariant] = useState("success");
  const [loading, setLoading] = useState(false);

  const styles = {
    card: { border: "none", borderRadius: "12px", overflow: "hidden" },
    header: { 
      backgroundColor: "#0d6efd", 
      color: "white", 
      padding: "20px", 
      textAlign: "center" 
    },
    storeName: { 
      fontSize: "1.3rem", 
      fontWeight: "700", 
      textTransform: "uppercase", 
      letterSpacing: "1px",
      marginBottom: "2px"
    },
    btnPrimary: {
      backgroundColor: "#0d6efd",
      border: "none",
      padding: "10px",
      fontWeight: "bold",
      borderRadius: "6px",
      transition: "0.3s"
    },
    label: {
      fontSize: "0.85rem",
      fontWeight: "600",
      color: "#495057",
      marginBottom: "5px"
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      setVariant("danger");
      setMessage("❌ Nome e E-mail são obrigatórios.");
      return;
    }

    const houveMudanca = 
      form.name !== userOriginal.name || 
      form.email !== userOriginal.email || 
      form.telefone !== (userOriginal.telefone || "") ||
      form.senha.trim() !== "";

    if (!houveMudanca) {
      setVariant("warning");
      setMessage("⚠️ Nenhuma alteração para salvar.");
      return;
    }

    setLoading(true);
    const payload = { name: form.name, email: form.email, telefone: form.telefone };
    if (form.senha.trim()) {
      payload.senha = form.senha;
      payload.senha_atual = form.senha_atual;
    }

    try {
      const res = await fetch("http://localhost:8000/api/user/alterar", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("user", JSON.stringify(data.user));
        setVariant("success");
        setMessage("✅ Dados atualizados com sucesso!");
        setForm(prev => ({ ...prev, senha: "", senha_atual: "" }));
      } else {
        const errorData = await res.json();
        setVariant("danger");
        setMessage(`❌ ${errorData.message || "Erro ao salvar"}`);
      }
    } catch (error) {
      setVariant("danger");
      setMessage("❌ Erro de conexão com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5" style={{ maxWidth: "550px" }}>
      <Card style={styles.card} className="shadow-sm">
        {/* Cabeçalho compacto com a cor #0d6efd */}
        <div style={styles.header}>
       
          <div>Configurações de Perfil</div>
        </div>

        <Card.Body className="p-4">
          {message && <Alert variant={variant} className="py-2 text-center small border-0 mb-4">{message}</Alert>}

          <Form>
            <Form.Group className="mb-3">
              <Form.Label style={styles.label}>Nome Completo</Form.Label>
              <Form.Control 
                name="name" 
                value={form.name} 
                onChange={handleChange} 
                placeholder="Seu nome"
              />
            </Form.Group>

            <Row>
              <Col sm={7}>
                <Form.Group className="mb-3">
                  <Form.Label style={styles.label}>E-mail</Form.Label>
                  <Form.Control 
                    name="email" 
                    value={form.email} 
                    onChange={handleChange}
                    placeholder="email@exemplo.com"
                  />
                </Form.Group>
              </Col>
              <Col sm={5}>
                <Form.Group className="mb-3">
                  <Form.Label style={styles.label}>Telefone</Form.Label>
                  <Form.Control 
                    name="telefone" 
                    value={form.telefone} 
                    onChange={handleChange}
                    placeholder="(00) 00000-0000"
                  />
                </Form.Group>
              </Col>
            </Row>

            <div className="my-4" style={{ borderTop: "1px solid #eee" }}></div>
            
            <h6 className="mb-3 text-muted" style={{ fontSize: "0.9rem" }}>Alterar Senha</h6>

            <Form.Group className="mb-2">
              <Form.Label style={styles.label}>Senha Atual</Form.Label>
              <Form.Control 
                type="password" 
                name="senha_atual" 
                value={form.senha_atual} 
                onChange={handleChange}
                placeholder="Confirme sua senha atual"
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label style={styles.label}>Nova Senha</Form.Label>
              <Form.Control 
                type="password" 
                name="senha" 
                value={form.senha} 
                onChange={handleChange}
                placeholder="Nova senha (min. 6 dígitos)"
              />
            </Form.Group>

            <Button 
              style={styles.btnPrimary} 
              className="w-100 mb-2 shadow-sm" 
              onClick={handleSubmit} 
              disabled={loading}
            >
              {loading ? "Salvando..." : "Salvar Alterações"}
            </Button>

            <Button 
              variant="link" 
              className="w-100 text-muted small text-decoration-none" 
              onClick={() => navigate("/menu")}
            >
              ← Cancelar e Voltar
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}