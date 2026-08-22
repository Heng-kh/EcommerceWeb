import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";

export default function Footer() {
  return (
    <footer className="site-footer">
      <Link to="/" className="brand">
        <span className="brand-mark">K</span>
        <span>SteavKicks</span>
      </Link>
      <div className="footer-links">
        <Link to="/shop">Shop</Link>
        <Link to="/collection">Collection</Link>
        <Link to="/blog">Blog</Link>
        <Link to="/contact">Contact</Link>
      </div>
      <p>React storefront with Laravel API backend.</p>
      <Link className="scroll-top" to="/" aria-label="Back to top">
        <ArrowUp size={21} />
      </Link>
    </footer>
  );
}
