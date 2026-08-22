import { useEffect, useState } from "react";
import { FolderOpen, ImageIcon } from "lucide-react";
import { resolveMediaUrl } from "../utils/helpers";

export default function ImageUrlField({
  name = "image",
  label = "Product Image",
  value,
  defaultValue = "",
  onChange,
  required = true,
  onUpload,
  compact = false,
}) {
  const isControlled = value !== undefined;
  const [internalUrl, setInternalUrl] = useState(defaultValue || "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [previewError, setPreviewError] = useState(false);

  const url = isControlled ? value : internalUrl;

  useEffect(() => {
    if (!isControlled) {
      setInternalUrl(defaultValue || "");
      setPreviewError(false);
      setUploadError("");
    }
  }, [defaultValue, isControlled]);

  const setUrl = (next) => {
    if (!isControlled) setInternalUrl(next);
    onChange?.(next);
    setPreviewError(false);
    setUploadError("");
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !onUpload) return;

    setUploading(true);
    setUploadError("");

    try {
      const uploadedUrl = await onUpload(file);
      setUrl(uploadedUrl);
      setPreviewError(false);
    } catch (err) {
      setUploadError(err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className={`image-url-field${compact ? " image-url-field-compact" : ""}`}>
      <span className="image-url-label">
        {label}
        {required && <em>*</em>}
      </span>

      <div className="image-url-row">
        <input
          name={name}
          type="url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://example.com/shoe.jpg or upload from your computer"
          required={required}
        />
        <label className={`btn btn-ghost image-browse-btn${uploading ? " is-loading" : ""}`}>
          <FolderOpen size={16} />
          {uploading ? "Uploading..." : "Browse"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/jpg,image/gif"
            disabled={uploading}
            onChange={handleFileChange}
          />
        </label>
      </div>

      {!compact && (
        <p className="image-url-hint">Paste an image link or click Browse to pick a file from your computer.</p>
      )}
      {uploadError && <p className="image-url-error">{uploadError}</p>}

      {url && !previewError ? (
        <div className="image-url-preview-wrap">
          <img
            src={resolveMediaUrl(url)}
            alt="Selected product preview"
            className="image-url-preview"
            onError={() => setPreviewError(true)}
          />
        </div>
      ) : url && previewError ? (
        <div className="image-url-preview-fallback">
          <ImageIcon size={18} />
          <span>Preview unavailable, but the URL will still be saved.</span>
        </div>
      ) : null}
    </div>
  );
}
