import React, { useEffect, useState, useCallback } from "react";
import { 
  Container, Table, Button, Modal, Form, Row, Col, 
  Card, Badge, InputGroup, Spinner 
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function Admin() {
  const navigate = useNavigate();
  
  const [produtos, setProdutos] = useState([]);
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState(null);
  
  const [showModal, setShowModal] = useState(false);
  const [produtoEdit, setProdutoEdit] = useState(null);
  const [adminNome, setAdminNome] = useState("Administrador");

  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    preco: "",
    estoque: "",
    categoria: "",
    imagem: null
  });

  const API_URL = "http://localhost:8000/api/produtos";
  const STORAGE_URL = "http://localhost:8000/storage/";

  const fetchProdutos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProdutos(data);
    } catch (err) {
      setError("Falha na conexão com a API.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const dadosSalvos = localStorage.getItem("user");
    if (dadosSalvos) {
      const user = JSON.parse(dadosSalvos);
      setAdminNome(user.name);
    }
    fetchProdutos();
  }, [fetchProdutos]);

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handleLogout = () => {
    if (window.confirm("Confirmar saída do sistema?")) {
      localStorage.clear();
      navigate("/login");
    }
  };

  const handleShowModal = (produto = null) => {
    setProdutoEdit(produto);
    setFormData({
      nome: produto ? produto.nome : "",
      descricao: produto ? produto.descricao : "",
      preco: produto ? produto.preco : "",
      estoque: produto ? produto.estoque : "",
      categoria: produto ? produto.categoria : "",
      imagem: null
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    const url = produtoEdit ? `${API_URL}/${produtoEdit.id}` : API_URL;

    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== null) data.append(key, formData[key]);
    });

    // Workaround para suporte a multipart/form-data em métodos PUT no Laravel
    if (produtoEdit) data.append("_method", "PUT");

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: data,
      });

      if (response.status === 401) {
        localStorage.clear();
        navigate("/login");
        return;
      }

      if (response.ok) {
        setShowModal(false);
        fetchProdutos();
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Erro na operação");
      }
    } catch (error) {
      alert("Erro de rede");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Confirmar exclusão permanente?")) return;
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          "Accept": "application/json",
          "Authorization": `Bearer ${token}`,
        },
      });

      if (response.ok) fetchProdutos();
    } catch (error) {
      console.error(error);
    }
  };

  const produtosFiltrados = produtos.filter((p) =>
    p.nome.toLowerCase().includes(busca.toLowerCase())
  );

  const investimentoTotal = produtos.reduce((acc, p) => {
    const valor = parseFloat(p.preco) || 0;
    const qtd = parseInt(p.estoque) || 0;
    return acc + (valor * qtd);
  }, 0);

  return (
    <Container fluid className="px-md-5 py-4 bg-light min-vh-100">
      <header className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-5 gap-3">
        <div>
          <Badge bg="primary" className="mb-2 px-3 py-2 text-uppercase fw-bold">Admin Panel</Badge>
          <h1 className="fw-bold m-0">Olá, {adminNome.split(' ')[0]} 👋</h1>
          <p className="text-muted m-0">Gestão de estoque e catálogo de produtos.</p>
        </div>
        <div className="d-flex gap-3">
          <Button variant="white" className="shadow-sm border fw-bold px-4" onClick={handleLogout}>
            Sair
          </Button>
          <Button variant="primary" className="shadow px-4 fw-bold" onClick={() => handleShowModal()}>
            + Adicionar Produto
          </Button>
        </div>
      </header>

      <Row className="g-4 mb-5">
        <Col lg={4}>
          <Card className="border-0 shadow-sm rounded-4 h-100 p-2">
            <Card.Body className="d-flex align-items-center">
              <div className="bg-primary bg-opacity-10 p-3 rounded-3 me-3">📦</div>
              <div>
                <h6 className="text-muted small fw-bold mb-1">CATÁLOGO TOTAL</h6>
                <h3 className="fw-bold m-0">{produtos.length} Itens</h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="border-0 shadow-sm rounded-4 h-100 p-2">
            <Card.Body className="d-flex align-items-center">
              <div className="bg-danger bg-opacity-10 p-3 rounded-3 me-3">⚠️</div>
              <div>
                <h6 className="text-muted small fw-bold mb-1">ESTOQUE CRÍTICO</h6>
                <h3 className="fw-bold m-0 text-danger">{produtos.filter(p => p.estoque < 5).length} em alerta</h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={4}>
          <Card className="border-0 shadow-sm rounded-4 h-100 p-2">
            <Card.Body className="d-flex align-items-center">
              <div className="bg-success bg-opacity-10 p-3 rounded-3 me-3">💰</div>
              <div>
                <h6 className="text-muted small fw-bold mb-1">VALOR EM ESTOQUE</h6>
                <h3 className="fw-bold m-0 text-success">
                  {investimentoTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </h3>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
        <Card.Header className="bg-white border-0 p-4">
          <Row className="align-items-center">
            <Col md={6}>
              <h5 className="fw-bold m-0">Inventário</h5>
            </Col>
            <Col md={6}>
              <InputGroup className="bg-light border-0 rounded-3">
                <InputGroup.Text className="bg-transparent border-0 ps-3">🔍</InputGroup.Text>
                <Form.Control
                  className="bg-transparent border-0 py-2 shadow-none"
                  placeholder="Filtrar por nome..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                />
              </InputGroup>
            </Col>
          </Row>
        </Card.Header>

        {loading ? (
          <div className="text-center p-5">
            <Spinner animation="border" variant="primary" />
          </div>
        ) : (
          <Table responsive hover className="mb-0">
            <thead className="bg-light text-muted small text-uppercase fw-bold">
              <tr>
                <th className="border-0 ps-4 py-3">Produto</th>
                <th className="border-0 py-3 text-center">Categoria</th>
                <th className="border-0 py-3 text-center">Preço</th>
                <th className="border-0 py-3 text-center">Estoque</th>
                <th className="border-0 pe-4 py-3 text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtosFiltrados.map((p) => (
                <tr key={p.id} className="align-middle">
                  <td className="ps-4 py-3">
                    <div className="d-flex align-items-center">
                      <img
                        src={p.imagem ? `${STORAGE_URL}${p.imagem}` : "https://via.placeholder.com/50"}
                        alt=""
                        className="rounded-3 me-3"
                        style={{ width: "50px", height: "50px", objectFit: "cover" }}
                      />
                      <div>
                        <div className="fw-bold text-dark">{p.nome}</div>
                        <div className="text-muted small">#{p.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="text-center">
                    <Badge bg="light" className="text-dark border px-3 py-2 text-capitalize">
                      {p.categoria || 'Geral'}
                    </Badge>
                  </td>
                  <td className="text-center fw-bold text-primary">
                    {parseFloat(p.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="text-center">
                    <Badge bg={p.estoque < 5 ? "danger" : "light"} className={p.estoque < 5 ? "px-3 py-2" : "text-dark border px-3 py-2"}>
                      {p.estoque} un
                    </Badge>
                  </td>
                  <td className="pe-4 py-3 text-end">
                    <Button variant="outline-warning" size="sm" className="me-2 fw-bold border-0" onClick={() => handleShowModal(p)}>
                      Editar
                    </Button>
                    <Button variant="outline-danger" size="sm" className="fw-bold border-0" onClick={() => handleDelete(p.id)}>
                      Remover
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton className="border-0 p-4">
          <Modal.Title className="fw-bold">
            {produtoEdit ? "Editar Item" : "Novo Registro"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-4 pt-0">
          <Form>
            <Row className="g-3">
              <Col md={12}>
                <Form.Label className="fw-bold small">Nome</Form.Label>
                <Form.Control 
                  name="nome"
                  className="py-2 bg-light border-0" 
                  value={formData.nome} 
                  onChange={handleInputChange} 
                />
              </Col>
              
              <Col md={12}>
                <Form.Label className="fw-bold small">Descrição</Form.Label>
                <Form.Control 
                  name="descricao"
                  as="textarea" 
                  rows={2} 
                  className="bg-light border-0" 
                  value={formData.descricao} 
                  onChange={handleInputChange} 
                />
              </Col>

              <Col md={6}>
                <Form.Label className="fw-bold small">Preço</Form.Label>
                <InputGroup>
                  <InputGroup.Text className="bg-light border-0">R$</InputGroup.Text>
                  <Form.Control 
                    name="preco"
                    type="number" 
                    step="0.01" 
                    className="bg-light border-0" 
                    value={formData.preco} 
                    onChange={handleInputChange} 
                  />
                </InputGroup>
              </Col>

              <Col md={6}>
                <Form.Label className="fw-bold small">Categoria</Form.Label>
                <Form.Select name="categoria" className="bg-light border-0 py-2" value={formData.categoria} onChange={handleInputChange}>
                  <option value="">Selecione...</option>
                  <option value="celulares">📱 Celulares</option>
                  <option value="perifericos">🖱️ Periféricos</option>
                  <option value="notebooks">💻 Notebooks</option>
                  <option value="monitores">🖥️ Monitores</option>
                </Form.Select>
              </Col>

              <Col md={6}>
                <Form.Label className="fw-bold small">Estoque</Form.Label>
                <Form.Control 
                  name="estoque"
                  type="number" 
                  className="bg-light border-0 py-2" 
                  value={formData.estoque} 
                  onChange={handleInputChange} 
                />
              </Col>

              <Col md={6}>
                <Form.Label className="fw-bold small">Imagem</Form.Label>
                <Form.Control 
                  name="imagem"
                  type="file" 
                  accept="image/*" 
                  className="bg-light border-0" 
                  onChange={handleInputChange} 
                />
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer className="border-0 p-4">
          <Button variant="light" className="fw-bold px-4 text-muted" onClick={() => setShowModal(false)}>
            Cancelar
          </Button>
          <Button variant="primary" className="fw-bold px-5 shadow" onClick={handleSave}>
            Confirmar
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}