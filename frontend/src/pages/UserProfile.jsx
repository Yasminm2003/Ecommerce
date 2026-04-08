import React, { useEffect, useState } from "react";
import { Container, Tabs, Tab, Table, Button } from "react-bootstrap";

const API_URL = "http://localhost:8000/api";

export default function UserProfile() {
  const [usuario, setUsuario] = useState(null);
  const [pedidos, setPedidos] = useState([]);
  const [comprados, setComprados] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");

  // Buscar dados do usuário
  const fetchUsuario = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsuario(data);
      }
    } catch (err) {
      console.error("Erro ao buscar usuário:", err);
    }
  };

  // Buscar pedidos do usuário
  const fetchPedidos = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/user/pedidos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setPedidos(data);
      }
    } catch (err) {
      console.error("Erro ao buscar pedidos:", err);
    }
  };

  // Buscar produtos comprados
  const fetchComprados = async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API_URL}/user/comprados`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setComprados(data);
      }
    } catch (err) {
      console.error("Erro ao buscar comprados:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsuario();
    fetchPedidos();
    fetchComprados();
  }, []);

  if (!token) return <p>Você precisa estar logado para acessar o perfil.</p>;
  if (loading) return <p>Carregando perfil...</p>;

  return (
    <Container className="mt-4">
      <h2>Perfil do Usuário</h2>
      <Tabs defaultActiveKey="info" className="mt-3">
        {/* Informações da conta */}
        <Tab eventKey="info" title="Informações da conta">
          {usuario && (
            <div className="mt-3">
              <p><strong>Nome:</strong> {usuario.name}</p>
              <p><strong>Email:</strong> {usuario.email}</p>
              <Button variant="warning" className="mt-2">
                Alterar dados
              </Button>
            </div>
          )}
        </Tab>

        {/* Meus pedidos */}
        <Tab eventKey="pedidos" title="Meus pedidos">
          <div className="mt-3">
            {pedidos.length === 0 ? (
              <p>Você não tem pedidos ainda.</p>
            ) : (
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Status</th>
                    <th>Data</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.status}</td>
                      <td>{new Date(p.created_at).toLocaleDateString()}</td>
                      <td>R$ {p.total}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
        </Tab>

        {/* Comprados */}
        <Tab eventKey="comprados" title="Comprados">
          <div className="mt-3">
            {comprados.length === 0 ? (
              <p>Você ainda não comprou produtos.</p>
            ) : (
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Quantidade</th>
                    <th>Preço</th>
                  </tr>
                </thead>
                <tbody>
                  {comprados.map((c, i) => (
                    <tr key={i}>
                      <td>{c.produto.nome}</td>
                      <td>{c.quantidade}</td>
                      <td>R$ {c.preco}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </div>
        </Tab>

        {/* Sair */}
        <Tab eventKey="sair" title="Sair">
          <div className="mt-3">
            <Button
              variant="danger"
              onClick={() => {
                localStorage.removeItem("token");
                window.location.href = "/";
              }}
            >
              Sair da conta
            </Button>
          </div>
        </Tab>
      </Tabs>
    </Container>
  );
}