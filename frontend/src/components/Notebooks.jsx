import React, { useEffect, useState } from "react";
import { Button, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import ProductGrid from "./ProductGrid"; 

export default function Notebooks({ addToCart }) {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Buscamos os dados assim que o usuário entra na página de notebooks
  useEffect(() => {
    // Requisição filtrada para trazer apenas o que é notebook do nosso banco Laravel
    fetch("http://localhost:8000/api/produtos?categoria=notebooks")
      .then((res) => res.json())
      .then((data) => {
        setProdutos(data);
        setLoading(false); // Finaliza o estado de carregamento para exibir a grade
      })
      .catch((err) => {
        console.error("Ops! Tivemos um probleminha ao buscar os notebooks:", err);
        setLoading(false); // Garante que a interface não fique travada em caso de falha
      });
  }, []);

  return (
    <Container className="py-4">
      {/* Botão de retorno estilizado em azul para manter a identidade visual */}
      <div className="mb-4">
        <Button 
          variant="primary" 
          onClick={() => navigate("/")} 
          className="fw-bold px-4 shadow-sm"
        >
          ← Voltar ao Menu
        </Button>
      </div>

      {/* Exibição organizada dos produtos através do nosso componente de grid */}
      <ProductGrid 
        titulo="💻 Notebooks" 
        produtos={produtos} 
        addToCart={addToCart} 
        loading={loading}
      />
    </Container>
  );
}