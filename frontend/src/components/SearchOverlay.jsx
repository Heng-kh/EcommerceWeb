import { Minus, Plus, X } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function SearchOverlay() {
  const { products, searchOpen, setSearchOpen, query, setQuery, addToCart } = useStore();

  const results = products.filter((product) =>
    product.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className={`overlay ${searchOpen ? "open" : ""}`} aria-hidden={!searchOpen}>
      <div className="search-panel">
        <button className="icon-button close" aria-label="Close search" onClick={() => setSearchOpen(false)}>
          <X size={26} />
        </button>
        <label htmlFor="site-search">Search shoes</label>
        <input
          id="site-search"
          type="search"
          placeholder="Try Running Sole"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoComplete="off"
        />
        <div className="search-results">
          {results.map((product) => (
            <button key={product.id} onClick={() => addToCart(product)}>
              <img src={product.image} alt="" />
              <span>{product.name}</span>
              <strong>${product.price.toFixed(2)}</strong>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
