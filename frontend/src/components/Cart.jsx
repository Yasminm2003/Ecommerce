import React from "react";
import { Link } from "react-router-dom";

const IMG_URL = "http://localhost:8000/storage/";

export default function Cart({ cart, closeCart, removeFromCart, setCart }) {
  // calcula o total garantindo que preco seja número
  const total = cart.reduce((sum, item) => {
    const preco = Number(item.preco) || 0;
    const qty = Number(item.qty) || 0;
    return sum + (qty * preco);
  }, 0);

  const clearCart = () => setCart([]);

  return (
    <div className="cartOverlay">
      <div className="cartSidebar">
        <div className="cartHeader">
          <span> Meu Carrinho</span>
          <button onClick={closeCart}>✖</button>
        </div>

        {cart.length === 0 ? (
          <p>Seu carrinho está vazio.</p>
        ) : (
          cart.map((item) => (
            <div key={item.id} className="cartItem">
              {item.imagem && (
                <img src={IMG_URL + item.imagem} alt={item.nome} />
              )}
              <div className="cartItemInfo">
                <div className="cartItemName">{item.nome}</div>
                <div className="cartItemPrice">
                  {item.qty}x R$ {(Number(item.preco) || 0).toFixed(2)} ={" "}
                  <strong>
                    R$ {(Number(item.qty) * (Number(item.preco) || 0)).toFixed(2)}
                  </strong>
                </div>
              </div>
              <button
                className="removeButton"
                onClick={() => removeFromCart(item.id)}
              >
                Remover
              </button>
            </div>
          ))
        )}

        <div className="cartFooter">
          <div className="cartTotal">Total: R$ {total.toFixed(2)}</div>

          {/* Botão que leva para a página de checkout */}
          <Link to="/checkout" style={{ textDecoration: "none" }}>
            <button className="checkoutButton">Finalizar Compra</button>
          </Link>

          <button className="removeButton" onClick={clearCart}>
            🗑️ Limpar Carrinho
          </button>
        </div>
      </div>
    </div>
  );
}