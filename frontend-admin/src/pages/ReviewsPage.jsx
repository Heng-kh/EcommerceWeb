import { useState } from "react";
import { Trash2, Search, X, Star } from "lucide-react";
import { useAdmin } from "../context/AdminContext";

export default function ReviewsPage() {
  const { reviews, removeReview } = useAdmin();
  const [search, setSearch] = useState("");
  const [filterRating, setFilterRating] = useState("all");

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this review?")) {
      await removeReview(id);
    }
  };

  const filtered = reviews.filter((r) => {
    const matchesSearch =
      (r.product_name && r.product_name.toLowerCase().includes(search.toLowerCase())) ||
      (r.user_name && r.user_name.toLowerCase().includes(search.toLowerCase())) ||
      (r.comment && r.comment.toLowerCase().includes(search.toLowerCase()));
    
    const matchesRating = filterRating === "all" || r.rating.toString() === filterRating;

    return matchesSearch && matchesRating;
  });

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Product Reviews</h1>
        <div style={{ display: "flex", gap: "1rem" }}>
          <select className="admin-input" value={filterRating} onChange={(e) => setFilterRating(e.target.value)}>
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
          <div className="admin-search-box">
            <Search size={16} className="search-icon" />
            <input type="text" placeholder="Search reviews..." value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && <button type="button" className="clear-search" onClick={() => setSearch("")}><X size={14} /></button>}
          </div>
        </div>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Customer</th>
              <th>Rating</th>
              <th>Comment</th>
              <th>Date</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((review) => (
              <tr key={review.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {review.product_image && <img src={review.product_image} alt="" style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4 }} />}
                    <span style={{ fontSize: "0.9em", maxWidth: 150, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={review.product_name}>
                      {review.product_name}
                    </span>
                  </div>
                </td>
                <td>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <strong>{review.user_name}</strong>
                    <span style={{ fontSize: "0.8em", color: "var(--muted)" }}>{review.user_email}</span>
                  </div>
                </td>
                <td>
                  <div style={{ display: "flex", color: "#f59e0b" }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} size={14} fill={star <= review.rating ? "currentColor" : "none"} color={star <= review.rating ? "currentColor" : "var(--line)"} />
                    ))}
                  </div>
                </td>
                <td>
                  <p style={{ margin: 0, fontSize: "0.9em", maxWidth: 250, overflow: "hidden", textOverflow: "ellipsis", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }} title={review.comment}>
                    {review.comment || <span style={{ color: "var(--muted)", fontStyle: "italic" }}>No comment</span>}
                  </p>
                </td>
                <td style={{ fontSize: "0.9em", color: "var(--muted)" }}>
                  {new Date(review.created_at).toLocaleDateString()}
                </td>
                <td className="text-right">
                  <div className="table-actions">
                    <button type="button" className="btn-icon btn-icon-danger" title="Delete Review" onClick={() => handleDelete(review.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem" }}>No reviews found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
