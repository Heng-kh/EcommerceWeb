import { Link, useParams } from "react-router-dom";
import PageHero, { Breadcrumbs } from "../components/PageHero";
import { blogPosts } from "../data/blog";

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = blogPosts.find((item) => item.slug === slug);

  if (!post) {
    return (
      <section className="section page-section empty-page">
        <h1>Article not found</h1>
        <Link to="/blog" className="solid-cta">Back to Blog</Link>
      </section>
    );
  }

  return (
    <>
      <PageHero eyebrow={post.category} title={post.title} text={`${post.author} · ${post.readTime}`} image={post.image} />
      <article className="section page-section blog-article">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Blog", to: "/blog" }, { label: post.title }]} />
        <p className="blog-lead">{post.excerpt}</p>
        <div className="blog-body">
          {post.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <Link to="/blog" className="outline-cta">Back to all posts</Link>
      </article>
    </>
  );
}
