import { Card, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function UsuarioPerfil() {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  return (
    <Card className="usuarioPerfil-card">
      {/* Avatar do usuário */}
      <img
        src="https://via.placeholder.com/90"
        alt="Avatar"
        className="usuarioPerfil-avatar"
      />

      <h5 className="fw-bold">Informações do Usuário</h5>
      <p><strong>Nome:</strong> {user?.name}</p>
      <p><strong>Email:</strong> {user?.email}</p>

      <div className="d-flex flex-wrap gap-2 mt-3">
        <Button className="btn-azul flex-grow-1" onClick={() => navigate("/pedidos")}>
          <i className="bi bi-box-seam"></i> Meus Pedidos
        </Button>
        <Button className="btn-azul flex-grow-1" onClick={() => navigate("/comprados")}>
          <i className="bi bi-bag-check-fill"></i> Comprados
        </Button>
        <Button className="btn-azul flex-grow-1" onClick={() => navigate("/alterar")}>
          <i className="bi bi-pencil-square"></i> Alterar Dados
        </Button>
      </div>
    </Card>
  );
}
