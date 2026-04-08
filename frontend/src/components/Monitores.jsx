import React, { useEffect, useState } from "react";
import { Button, Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import ProductGrid from "./ProductGrid"; 

export default function Monitores({ addToCart }) {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // O efeito colateral que busca os dados assim que o componente aparece na tela
  useEffect(() => {
    // Fazemos a requisição filtrando especificamente pela categoria de monitores no Laravel
    fetch("http://localhost:8000/api/produtos?categoria=monitores")
      .then((res) => res.json())
      .then((data) => {
        setProdutos(data);
        setLoading(false); // Desativa o estado de carregamento após receber os dados
      })
      .catch((err) => {
        console.error("Ops! Tivemos um erro ao buscar os monitores:", err);
        setLoading(false); // Evita que a tela fique travada no "Carregando" se houver erro
      });
  }, []);

  return (
    <Container className="py-4">
      {/* Botão de retorno com estilo consistente para facilitar a navegação do usuário */}
      <div className="mb-4">
        <Button 
          variant="primary" 
          onClick={() => navigate("/")} 
          className="fw-bold px-4 shadow-sm"
        >
          ← Voltar ao Menu
        </Button>
      </div>

      {/* Repassamos a lógica e os dados para o ProductGrid, mantendo o código limpo */}
      <ProductGrid 
        titulo="🖥️ Monitores" 
        produtos={produtos} 
        addToCart={addToCart} 
        loading={loading}
      />
    </Container>
  );
}