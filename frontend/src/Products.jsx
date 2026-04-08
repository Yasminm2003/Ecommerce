import { useEffect, useState, useRef } from "react";
import {
  Navbar,
  Nav,
  Container,
  Button,
  Card,
  Row,
  Col,
  Form,
  Alert,
  Modal,
  InputGroup
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import "./Products.css";

const API_URL = "http://localhost:8000/api/produtos";
const IMG_URL = "http://localhost:8000/storage/";

export default function Products({ cart, setCart, isAdmin }) {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState(""); 
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [showCart, setShowCart] = useState(false);
  const fileRef = useRef();
  const navigate = useNavigate();

  const fetchProducts = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  //  FUNÇÃO AUXILIAR PARA CORRIGIR URL DA IMAGEM
  const getFullImageUrl = (path) => {
    if (!path) return "https://via.placeholder.com/300x200?text=Sem+Imagem";
    
    const cleanPath = path.replace("public/", "");
    return `${IMG_URL}${cleanPath}`;
  };

  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) =>
          p.id === product.id ? { ...p, qty: (p.qty || 1) + 1 } : p
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart((prev) => {
      const exists = prev.find((p) => p.id === id);
      if (exists && exists.qty > 1) {
        return prev.map((p) =>
          p.id === id ? { ...p, qty: p.qty - 1 } : p
        );
      }
      return prev.filter((p) => p.id !== id);
    });
  };

  const saveProduct = async () => {
    if (!name || !price) return;

    const formData = new FormData();
    formData.append("nome", name);
    formData.append("preco", parseFloat(price));
    formData.append("descricao", "");
    formData.append("estoque", 0);

    if (image) formData.append("imagem", image);

    if (editingId) {
      formData.append("_method", "PUT");
      await fetch(`${API_URL}/${editingId}`, { method: "POST", body: formData });
      setMessage("✅ Produto atualizado!");
    } else {
      await fetch(API_URL, { method: "POST", body: formData });
      setMessage("✅ Produto criado!");
    }

    resetForm();
    fetchProducts();
    setTimeout(() => setMessage(""), 3000);
  };

  const deleteProduct = async (id) => {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    setMessage("🗑️ Produto removido!");
    fetchProducts();
    setTimeout(() => setMessage(""), 3000);
  };

  const editProduct = (p) => {
    setName(p.nome);
    setPrice(p.preco);
    setPreview(getFullImageUrl(p.imagem));
    setEditingId(p.id);
  };

  const resetForm = () => {
    setName("");
    setPrice("");
    setImage(null);
    setPreview(null);
    setEditingId(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  //  FILTRO DE PRODUTOS
  const filteredProducts = products.filter((p) =>
    p.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div>
      <Navbar className="customNavbar" expand="lg">
        <Container>
          <Navbar.Brand className="navBrand">Minha Loja</Navbar.Brand>
          <Nav className="ms-auto">
            <Nav.Link onClick={() => setShowCart(true)}>
               Carrinho ({cart.reduce((sum, p) => sum + (p.qty || 0), 0)})
            </Nav.Link>
            <Nav.Link onClick={() => navigate("/login")}>🚪 Logout</Nav.Link>
          </Nav>
        </Container>
      </Navbar>

      <Container className="mt-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="pageTitle mb-0">Produtos</h1>
          
          {/* BARRA DE BUSCA */}
          <div style={{ width: "300px" }}>
            <InputGroup>
              <InputGroup.Text>🔍</InputGroup.Text>
              <Form.Control
                placeholder="Buscar produto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </InputGroup>
          </div>
        </div>

        {message && <Alert variant="info">{message}</Alert>}

        {isAdmin && (
          <Card className="productFormCard mb-4 p-3 shadow-sm">
            <h4>{editingId ? "Editar Produto" : "Adicionar Produto"}</h4>
            <Form>
              <Row>
                <Col md={4}>
                  <Form.Control
                    placeholder="Nome do produto"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mb-2"
                  />
                </Col>
                <Col md={3}>
                  <Form.Control
                    type="number"
                    placeholder="Preço"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="mb-2"
                  />
                </Col>
                <Col md={5}>
                  <Form.Control
                    type="file"
                    ref={fileRef}
                    onChange={(e) => {
                      const file = e.target.files[0];
                      setImage(file);
                      setPreview(URL.createObjectURL(file));
                    }}
                  />
                </Col>
              </Row>
              {preview && <img src={preview} className="previewImg my-3" alt="" style={{ height: "80px", borderRadius: "8px" }} />}
              <div className="d-flex gap-2 mt-2">
                <Button className="btnAdd" onClick={saveProduct}>
                  {editingId ? "Salvar edição" : "+ Criar"}
                </Button>
                {editingId && <Button variant="outline-secondary" onClick={resetForm}>Cancelar</Button>}
              </div>
            </Form>
          </Card>
        )}

        <Row>
          {filteredProducts.map((p) => (
            <Col md={4} key={p.id} className="mb-4">
              <Card className="productCard h-100 shadow-sm border-0">
                <Card.Img
                  variant="top"
                  src={getFullImageUrl(p.imagem)}
                  className="productImage"
                  style={{ height: "200px", objectFit: "cover" }}
                  onError={(e) => { e.target.src = "https://via.placeholder.com/300x200?text=Erro+Imagem"; }}
                />
                <Card.Body>
                  <Card.Title className="productTitle">{p.nome}</Card.Title>
                  <Card.Text className="productPrice fw-bold text-primary">
                    R$ {parseFloat(p.preco).toFixed(2)}
                  </Card.Text>
                  <div className="d-grid gap-2">
                    <Button className="btnAdd" onClick={() => addToCart(p)}>Adicionar</Button>
                    <Button variant="outline-dark" size="sm" onClick={() => navigate(`/produtos/${p.id}`)}>Detalhes</Button>
                    {isAdmin && (
                      <div className="d-flex gap-2">
                        <Button variant="warning" size="sm" className="w-100" onClick={() => editProduct(p)}>Editar</Button>
                        <Button variant="danger" size="sm" className="w-100" onClick={() => deleteProduct(p.id)}>Sair</Button>
                      </div>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </Container>

      {/* Modal Carrinho (Mantido igual, mas com a função getFullImageUrl) */}
      <Modal show={showCart} onHide={() => setShowCart(false)} size="lg">
        <Modal.Header closeButton><Modal.Title>Carrinho</Modal.Title></Modal.Header>
        <Modal.Body>
          {cart.map((item) => (
            <div key={item.id} className="d-flex align-items-center mb-3 p-2 border rounded">
              <img src={getFullImageUrl(item.imagem)} alt={item.nome} style={{ width: "60px", height: "60px", objectFit: "cover", marginRight: "10px" }} />
              <div className="flex-grow-1">
                <h6>{item.nome}</h6>
                <div className="d-flex align-items-center gap-2">
                  <Button size="sm" variant="outline-secondary" onClick={() => removeFromCart(item.id)}>-</Button>
                  <span>{item.qty}</span>
                  <Button size="sm" variant="outline-secondary" onClick={() => addToCart(item)}>+</Button>
                </div>
              </div>
              <div className="fw-bold">R$ {(item.preco * item.qty).toFixed(2)}</div>
            </div>
          ))}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={() => navigate("/checkout")}>Finalizar</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}