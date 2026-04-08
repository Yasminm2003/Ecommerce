import React, { useEffect, useState } from "react";
import { Button, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import ProductGrid from "./ProductGrid"; 

export default function Celulares({ addToCart }) {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Filtro via query string: performático por processar no banco (Laravel) e não no JS
    fetch("http://localhost:8000/api/produtos?categoria=celulares")
      .then((res) => res.json())
      .then((data) => {
        setProdutos(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro na API:", err);
        setLoading(false);
      });
  }, []);

  return (
    <Container className="py-4">
      <Button 
        variant="primary" 
        onClick={() => navigate("/")} 
        className="mb-4 fw-bold shadow-sm"
        style={{ backgroundColor: "#1D6DFA", border: "none" }}
      >
        ← Voltar
      </Button>

      {/* Reuso de componente (DRY): centraliza a lógica visual dos cards */}
      <ProductGrid 
        titulo="📱 Celulares" 
        produtos={produtos} 
        addToCart={addToCart} 
        loading={loading}
      />
    </Container>
  );
}