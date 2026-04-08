import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  // 1. Busca o usuário salvo no localStorage
  const userJson = localStorage.getItem("user");
  const user = userJson ? JSON.parse(userJson) : null;

  // 2. Verifica se o usuário existe e se o campo 'adm' é 'admin'
  if (!user || user.adm !== "admin") {
    // Se não for admin, manda para o login
    return <Navigate to="/login" replace />;
  }

  // 3. Se for admin, renderiza a página (children)
  return children;
};

export default ProtectedRoute;