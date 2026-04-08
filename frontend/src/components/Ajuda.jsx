import React from "react";
import { Container, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function Ajuda() {
  const navigate = useNavigate();

  return (
    <Container className="text-center py-5 mt-5">
      <div style={{ fontSize: "5rem" }}>🛠️</div>
      <h2 className="fw-bold">Central de Ajuda</h2>
      <p className="text-muted fs-5">
        Esta página está em desenvolvimento. <br />
        Em breve você encontrará aqui as Perguntas Frequentes (FAQ).
      </p>
      <Button 
        variant="primary" 
        className="mt-3 px-4 py-2 fw-bold" 
        onClick={() => navigate(-1)}
      >
        Voltar para a Loja
      </Button>
    </Container>
  );
}