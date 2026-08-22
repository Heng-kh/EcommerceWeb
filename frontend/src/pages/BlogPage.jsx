import { Link } from "react-router-dom";
import PageHero, { Breadcrumbs } from "../components/PageHero";
import { blogPosts } from "../data/blog";

export default function BlogPage() {
  return (
    <>
      <PageHero
        eyebrow="Journal"
        title="SteavKicks Blog"
        text="Guides, care tips, and street style notes from the team."
        image="https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=2200&q=90"
      />
      <section className="section page-section">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Blog" }]} />
        <div className="blog-grid">
          {blogPosts.map((post) => (
            <article className="blog-card" key={post.slug}>
              <Link to={`/blog/${post.slug}`}>
                <img src={post.image} alt={post.title} />
              </Link>
              <div>
                <span>{post.category} · {post.date}</span>
                <Link to={`/blog/${post.slug}`}>
                  <h2>{post.title}</h2>
                </Link>
                <p>{post.excerpt}</p>
                <Link to={`/blog/${post.slug}`} className="text-link">Read article</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
