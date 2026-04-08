import React, { useEffect, useState } from "react";
import { Button, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import ProductGrid from "./ProductGrid"; 

export default function Perifericos({ addToCart }) {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Busca na API filtrando por 'perifericos'
    fetch("http://localhost:8000/api/produtos?categoria=perifericos")
      .then((res) => res.json())
      .then((data) => {
        setProdutos(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Erro ao carregar periféricos:", err);
        setLoading(false);
      });
  }, []);

  return (
    <Container className="py-4">
      <div className="mb-4">
        <Button 
          variant="primary" 
          onClick={() => navigate("/")} 
          className="fw-bold px-4 shadow-sm"
        >
          ← Voltar ao Menu
        </Button>
      </div>

      <ProductGrid 
        titulo="🎧 Acessórios e Periféricos" 
        produtos={produtos} 
        addToCart={addToCart} 
        loading={loading}
      />
    </Container>
  );
}