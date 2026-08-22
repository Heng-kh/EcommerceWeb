import { Link } from "react-router-dom";

export default function PageHero({ eyebrow, title, text, image }) {
  return (
    <section className="page-hero" style={image ? { backgroundImage: `url(${image})` } : undefined}>
      <div className="page-hero-copy">
        {eyebrow && <p>{eyebrow}</p>}
        <h1>{title}</h1>
        {text && <span>{text}</span>}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span key={item.label}>
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span>{item.label}</span>}
          {index < items.length - 1 && <em>/</em>}
        </span>
      ))}
    </nav>
  );
}
