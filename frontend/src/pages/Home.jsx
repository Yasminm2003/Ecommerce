import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import { getProducts, deleteProduct } from "../services/api";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    const data = await getProducts();
    setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  //  filtro
  const filtered = products.filter((p) =>
    p.nome.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.container}>
      
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.title}>Produtos</h1>
        <p style={styles.subtitle}>
          Gerencie seus produtos com estilo
        </p>
      </div>

      {/* BUSCA */}
      <div style={styles.searchBox}>
        <input
          placeholder="🔍 Buscar produtos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.input}
        />
      </div>

      {/* LOADING */}
      {loading && <p style={styles.loading}>Carregando...</p>}

      {/* LISTA */}
      <div style={styles.grid}>
        {filtered.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onDelete={async (id) => {
              await deleteProduct(id);
              fetchProducts();
            }}
          />
        ))}
      </div>

      {/* VAZIO */}
      {!loading && filtered.length === 0 && (
        <p style={styles.empty}>
          Nenhum produto encontrado 😢
        </p>
      )}
    </div>
  );
}


const styles = {
  container: {
    padding: "40px",
    fontFamily: "Inter, sans-serif",
    background: "#f9fafb",
    minHeight: "100vh",
  },

  header: {
    marginBottom: "30px",
  },

  title: {
    fontSize: "32px",
    marginBottom: "5px",
    fontWeight: "600",
  },

  subtitle: {
    color: "#6b7280",
    fontSize: "14px",
  },

  searchBox: {
    marginBottom: "30px",
  },

  input: {
    padding: "12px 16px",
    width: "100%",
    maxWidth: "400px",
    borderRadius: "12px",
    border: "1px solid #e5e7eb",
    outline: "none",
    fontSize: "14px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    transition: "0.2s",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "20px",
  },

  loading: {
    color: "#999",
    marginBottom: "20px",
  },

  empty: {
    marginTop: "20px",
    color: "#999",
  },
};