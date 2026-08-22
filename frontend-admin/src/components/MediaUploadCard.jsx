import { useState } from "react";
import { FolderOpen, Link2, Save } from "lucide-react";
import { SHOP_CATEGORIES } from "../utils/helpers";
import { resolveMediaUrl } from "../utils/helpers";

export default function MediaUploadCard({ item, uploading, saving, onUpload, onSaveMeta, onSaveImageUrl }) {
  const [label, setLabel] = useState(item.label || "");
  const [subtitle, setSubtitle] = useState(item.subtitle || "");
  const [shopCategory, setShopCategory] = useState(item.shop_category || "");
  const [badge, setBadge] = useState(item.badge || "");
  const [imageUrl, setImageUrl] = useState("");

  const previewUrl = resolveMediaUrl(
    item.image_url,
    item.updated_at ? new Date(item.updated_at).getTime() : undefined
  );

  const handleSave = async (event) => {
    event.preventDefault();
    await onSaveMeta({
      label,
      subtitle: subtitle || null,
      shop_category: shopCategory || null,
      badge: badge || null,
    });
  };

  const handleSaveImageUrl = async (event) => {
    event.preventDefault();
    if (!imageUrl.trim() || !onSaveImageUrl) return;
    await onSaveImageUrl(imageUrl.trim());
    setImageUrl("");
  };

  return (
    <article className="admin-media-card">
      <div className="admin-media-preview">
        <img src={previewUrl} alt={item.label} />
      </div>
      <div className="admin-media-body">
        <form className="media-meta-form" onSubmit={handleSave}>
          <label>
            Display Name
            <input value={label} onChange={(e) => setLabel(e.target.value)} required />
          </label>
          <label>
            Subtitle / Description
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} />
          </label>
          {item.section !== "home_collections" && (
            <label>
              Shop Category
              <select value={shopCategory} onChange={(e) => setShopCategory(e.target.value)}>
                <option value="">None</option>
                {SHOP_CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
          )}
          {item.section === "featured_spotlight" && (
            <label>
              Badge
              <input value={badge} onChange={(e) => setBadge(e.target.value)} placeholder="New, Hot..." />
            </label>
          )}
          <button type="submit" className="btn btn-ghost btn-small" disabled={saving}>
            <Save size={16} />
            {saving ? "Saving..." : "Save Details"}
          </button>
        </form>

        <label className={`admin-upload-btn${uploading ? " is-loading" : ""}`}>
          <FolderOpen size={18} />
          {uploading ? "Uploading..." : "Browse from computer"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/jpg,image/gif"
            disabled={uploading}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onUpload(file);
              event.target.value = "";
            }}
          />
        </label>

        <form className="media-image-url-form" onSubmit={handleSaveImageUrl}>
          <label>
            Or paste image URL
            <div className="image-url-row">
              <input
                type="url"
                value={imageUrl}
                onChange={(event) => setImageUrl(event.target.value)}
                placeholder="https://example.com/banner.jpg"
              />
              <button type="submit" className="btn btn-ghost btn-small" disabled={saving || !imageUrl.trim()}>
                <Link2 size={16} />
                Use URL
              </button>
            </div>
          </label>
        </form>
      </div>
    </article>
  );
}
