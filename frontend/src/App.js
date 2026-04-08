import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";

import Products from "./Products";
import Checkout from "./components/Checkout";
import Login from "./components/Login";
import Menu from "./components/Menu";
import Orders from "./components/Orders";
import Cadastro from "./components/Cadastro";
import Admin from "./components/Admin";
import ProdutoDetalhes from "./components/ProdutoDetalhes";
import UsuarioPerfil from "./components/UsuarioPerfil"; 
import Comprados from "./components/Comprados";
import AlterarDados from "./components/AlterarDados";
import Ajuda from "./components/Ajuda";
import Contato from "./components/Contato";

// Importação da Rota Protegida
import ProtectedRoute from "./components/ProtectedRoute";

// Novas páginas de departamentos
import Notebooks from "./components/Notebooks";
import Tablets from "./components/Tablets";
import Monitores from "./components/Monitores";
import Computadores from "./components/Computadores";
import Perifericos from "./components/Perifericos";
import Celulares from "./components/Celulares"; 

import Success from "./pages/Success";

function App() {
  const [cart, setCart] = useState([]);
  const clearCart = () => setCart([]);

  const addToCart = (produto) => {
    setCart(prev => {
      const existe = prev.find(p => p.id === produto.id);
      if (existe) return prev.map(p => p.id === produto.id ? { ...p, qty: (p.qty || 1) + 1 } : p);
      return [...prev, { ...produto, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => {
      const existe = prev.find(p => p.id === id);
      if (existe && existe.qty > 1) return prev.map(p => p.id === id ? { ...p, qty: p.qty - 1 } : p);
      return prev.filter(p => p.id !== id);
    });
  };

  return (
    <div className="App">
      <Routes>
        {/* Página inicial */}
        <Route path="/" element={<Menu cart={cart} setCart={setCart} />} />

        {/* Autenticação */}
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />

        {/* Menu */}
        <Route path="/menu" element={<Menu cart={cart} setCart={setCart} />} />

        {/* Checkout */}
        <Route path="/checkout" element={<Checkout cart={cart} clearCart={clearCart} />} />
        <Route path="/alterar" element={<AlterarDados />} />

        {/* Pedidos */}
        <Route path="/pedidos" element={<Orders />} />

        {/* Admin - 🔒 PROTEGIDA */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          } 
        />

        {/* Produto detalles */}
        <Route path="/produtos/:id" element={<ProdutoDetalhes />} />

        {/* Perfil do usuário */}
        <Route path="/perfil" element={<UsuarioPerfil />} />

        {/* Comprados */}
        <Route path="/comprados" element={<Comprados cart={cart} setCart={setCart} />} />

        {/* Departamentos */}
        <Route path="/produtos/notebooks" element={<Notebooks addToCart={addToCart} />} />
        <Route path="/produtos/tablets" element={<Tablets addToCart={addToCart} />} />
        <Route path="/produtos/monitores" element={<Monitores addToCart={addToCart} />} />
        <Route path="/produtos/computadores" element={<Computadores addToCart={addToCart} />} />
        <Route path="/produtos/perifericos" element={<Perifericos addToCart={addToCart} />} />
        <Route path="/produtos/celulares" element={<Celulares addToCart={addToCart} />} />

        {/* Suporte e Ajuda */}
        <Route path="/ajuda" element={<Ajuda />} />
        <Route path="/contato" element={<Contato />} /> {/* 🔹 ADICIONADO: Rota para contato */}

        {/* Rota para páginas não encontradas */}
        <Route path="*" element={<h2>Página não encontrada</h2>} />

        <Route path="/success" element={<Success />} />
      </Routes>
    </div>
  );
}

export default App;