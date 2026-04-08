import React from "react";
import "./Navbar.css";
import { useNavigate } from "react-router-dom";

export default function Navbar({ cartCount, openCart }) {
  const navigate = useNavigate();

  return (
    <div className="navbar">
      <h2 className="logo" onClick={() => navigate("/menu")}>Minha Loja</h2>

      <div className="navLinks">
        <button onClick={() => navigate("/produtos")}>Produtos</button>
        <button onClick={() => navigate("/checkout")}>Checkout</button>
        <button onClick={() => navigate("/pedidos")}>Meus Pedidos</button>
        <button onClick={openCart} className="cartButton">
          Carrinho ({cartCount})
        </button>
        <button onClick={() => navigate("/login")}>Logout</button>
      </div>
    </div>
  );
}
