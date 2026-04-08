import React, { useState } from 'react';

const TextoTruncado = ({ texto, limite = 120 }) => {
  const [expandido, setExpandido] = useState(false);

  if (!texto) return null;
  if (texto.length <= limite) return <p className="productDescription">{texto}</p>;

  return (
    <div className="description-container">
      <p className="productDescription mb-1">
        {expandido ? texto : `${texto.substring(0, limite)}...`}
      </p>
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setExpandido(!expandido);
        }}
        className="btn btn-link btn-sm p-0 fw-bold text-primary text-decoration-none"
        style={{ fontSize: '0.85rem' }}
      >
        {expandido ? "Ler menos" : "Ler mais"}
      </button>
    </div>
  );
};

export default TextoTruncado;