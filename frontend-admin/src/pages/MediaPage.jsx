import { useState } from "react";
import PageHeader from "../components/PageHeader";
import MediaUploadCard from "../components/MediaUploadCard";
import { useAdmin } from "../context/AdminContext";
import { groupMediaBySection, siteMediaSections } from "../utils/helpers";

export default function MediaPage() {
  const { mediaItems, loading, message, error, uploadMedia, saveMediaMeta, saveMediaImageUrl } = useAdmin();
  const [uploadingKey, setUploadingKey] = useState("");
  const [savingKey, setSavingKey] = useState("");
  const groupedMedia = groupMediaBySection(mediaItems);

  const handleUpload = async (key, file) => {
    setUploadingKey(key);
    try {
      await uploadMedia(key, file);
    } finally {
      setUploadingKey("");
    }
  };

  const handleSaveImageUrl = async (key, imageUrl) => {
    setSavingKey(key);
    try {
      await saveMediaImageUrl(key, imageUrl);
    } finally {
      setSavingKey("");
    }
  };

  const handleSaveMeta = async (key, data) => {
    setSavingKey(key);
    try {
      await saveMediaMeta(key, data);
    } finally {
      setSavingKey("");
    }
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Storefront"
        title="Banners & Collections"
        description="Set collection names, subtitles, shop categories, and upload images. Changes appear in the Featured menu and shop pages."
      />

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {loading && mediaItems.length === 0 ? (
        <p className="muted-text">Loading media slots...</p>
      ) : (
        Object.entries(groupedMedia).map(([section, items]) => (
          <section key={section} className="panel">
            <div className="panel-head">
              <div>
                <h2>{siteMediaSections[section] || section}</h2>
                <p>
                  {section === "featured_collections"
                    ? "These names show in the Featured menu and become the shop page title when clicked."
                    : "Upload images and edit labels for the live storefront."}
                </p>
              </div>
            </div>
            <div className="media-grid">
              {items.map((item) => (
                <MediaUploadCard
                  key={item.key}
                  item={item}
                  uploading={uploadingKey === item.key}
                  saving={savingKey === item.key}
                  onUpload={(file) => handleUpload(item.key, file)}
                  onSaveMeta={(data) => handleSaveMeta(item.key, data)}
                  onSaveImageUrl={(imageUrl) => handleSaveImageUrl(item.key, imageUrl)}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
