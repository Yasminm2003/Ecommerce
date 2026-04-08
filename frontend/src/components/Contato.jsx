import React from "react";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function Contato() {
  const navigate = useNavigate();

  // Definição dos ícones em SVG para não precisar instalar nada
  const icones = {
    email: <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
    fone: <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
    local: <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
  };

  const canais = [
    { icon: icones.email, title: "E-mail", info: "suporte@universotech.com" },
    { icon: icones.fone, title: "Telefone", info: "(88) 99999-9999" },
    { icon: icones.local, title: "Localização", info: "Crato, Ceará" }
  ];

  return (
    <Container className="py-5">
      <div className="text-center mb-5 mt-4">
        <h1 className="fw-bold">Canais de Atendimento</h1>
        <p className="text-muted">Como você prefere falar conosco?</p>
      </div>

      <Row className="g-4 mb-5 justify-content-center">
        {canais.map((item, index) => (
          <Col key={index} xs={12} md={4}>
            <Card className="h-100 border-0 shadow-sm text-center p-4">
              <Card.Body>
                <div className="text-primary mb-3">{item.icon}</div>
                <Card.Title className="fw-bold">{item.title}</Card.Title>
                <Card.Text className="text-dark">{item.info}</Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <div className="text-center">
        <Button variant="primary" className="px-5 fw-bold" onClick={() => navigate(-1)}>
          Voltar para a Loja
        </Button>
      </div>
    </Container>
  );
}