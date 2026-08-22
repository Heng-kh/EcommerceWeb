import { Link } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { categories } from "../data/products";

export default function CatalogFilters({ selectedCategory, onSelect }) {
  return (
    <div className="filter-group" aria-label="Product categories">
      <SlidersHorizontal size={18} />
      {categories.map((category) => (
        <button
          key={category}
          className={selectedCategory === category ? "active" : ""}
          onClick={() => onSelect(category)}
        >
          {category}
        </button>
      ))}
    </div>
  );
}

export function CategoryPills({ selectedCategory, onSelect }) {
  return (
    <div className="category-pills">
      {categories.map((category) => (
        <Link
          key={category}
          to={category === "All" ? "/shop" : `/shop?category=${category}`}
          className={selectedCategory === category ? "active" : ""}
          onClick={() => onSelect?.(category)}
        >
          {category}
        </Link>
      ))}
    </div>
  );
}
