import React, { useEffect, useState } from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";

export default function Computadores({ addToCart }) {
  const [produtos, setProdutos] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/api/produtos?categoria=computadores")
      .then(res => res.json())
      .then(data => setProdutos(data))
      .catch(() => console.log("Erro ao carregar computadores"));
  }, []);

  return (
    <Container className="mt-4">
      <h2>💻 Computadores</h2>
      <Row>
        {produtos.map(p => (
          <Col md={4} key={p.id} className="mb-4">
            <Card className="h-100 card-produto">
              {p.imagem && <Card.Img variant="top" src={`http://localhost:8000/storage/${p.imagem}`} style={{ height: "200px", objectFit: "cover" }} />}
              <Card.Body className="d-flex flex-column">
                <Card.Title>{p.nome}</Card.Title>
                <Card.Text>{p.descricao}</Card.Text>
                <h5>R$ {p.preco}</h5>
                <Button className="mt-auto" onClick={() => addToCart(p)}>Adicionar</Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}
