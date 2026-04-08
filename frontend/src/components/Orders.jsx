import React, { useEffect, useState } from "react";
import { Container, Card, Alert, Badge, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("❌ Você precisa estar logado para ver seus pedidos.");
      return;
    }

    fetch("http://localhost:8000/api/pedidos", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setOrders(data))
      .catch(() => setMessage("❌ Erro ao carregar pedidos"));
  }, []);

  // Função para definir cor do status
  const getStatusVariant = (status) => {
    switch (status) {
      case "pendente":
        return "warning"; // amarelo
      case "pago":
        return "success"; // verde
      case "enviado":
        return "info"; // azul
      case "entregue":
        return "secondary"; // cinza
      default:
        return "dark";
    }
  };

  return (
    <Container className="mt-5">
      <h2 className="fw-bold mb-4">Meus Pedidos</h2>
      {message && <Alert variant="danger">{message}</Alert>}
      {orders.map((order) => (
        <Card key={order.id} className="mb-3 p-3 shadow-sm border-0 rounded-3">
          <h5>
            Pedido #{order.id}{" "}
            <Badge bg={getStatusVariant(order.status)}>{order.status}</Badge>
          </h5>
          <p>
            <strong>Total:</strong> R$ {parseFloat(order.total).toFixed(2)}
          </p>
          <p>
            <strong>Cliente:</strong> {order.nome_cliente} ({order.email})
          </p>
          <ul>
            {order.items.map((item) => (
              <li key={item.id}>
                {item.nome} - {item.quantidade} x R$ {parseFloat(item.preco).toFixed(2)}
              </li>
            ))}
          </ul>
        </Card>
      ))}

      {/* Botão para voltar */}
      <div className="mt-4">
        <Button className="btn-azul" onClick={() => navigate("/menu")}>
          ← Voltar para Menu
        </Button>
      </div>
    </Container>
  );
}
