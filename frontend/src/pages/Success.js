import React from "react";
import { Card, Button } from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import "./Success.css";

export default function Success() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Pegando o nome do usuário do localStorage se não vier pelo state
  const user = JSON.parse(localStorage.getItem("user"));
  const cliente = location.state?.cliente || user?.name?.split(' ')[0] || "Cliente";

  return (
    <div className="success-wrapper">
      <Card className="success-card">
        <div className="success-icon-animation">🎉</div>
        
        <h2 className="fw-bold">Tudo Pronto!</h2>
        
        <p className="text-muted px-2">
          Obrigado pela confiança, <span className="text-primary fw-bold">{cliente}</span>. <br/>
          Sua experiência na **Universo Tech** começa agora.
        </p>

        {/* Substituído o Número do Pedido por Status de Preparação */}
        <div className="pedido-badge">
          <span className="text-uppercase text-muted fw-bold d-block mb-1" style={{ fontSize: '0.7rem', letterSpacing: '1px' }}>
            STATUS ATUAL
          </span>
          <span className="pedido-numero" style={{ fontSize: '1.1rem', color: '#28a745' }}>
            📦 Preparando Envio
          </span>
        </div>

        <div className="d-grid gap-2 w-100 mt-3">
          <Button 
            variant="primary"
            className="w-100 rounded-pill shadow-sm fw-bold"
            onClick={() => navigate("/comprados")}
          >
            ACOMPANHAR PEDIDO
          </Button>

          <Button 
            variant="link"
            className="text-muted text-decoration-none sm"
            style={{ fontSize: '0.9rem' }}
            onClick={() => navigate("/")}
          >
            Voltar para a Loja
          </Button>
        </div>
      </Card>
    </div>
  ); 
}