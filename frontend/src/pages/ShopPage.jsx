import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import CatalogFilters from "../components/CatalogFilters";
import PageHero, { Breadcrumbs } from "../components/PageHero";
import { getShopPageMeta } from "../data/siteMediaDefaults";
import { useStore } from "../context/StoreContext";

const defaultHeroImage =
  "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=2200&q=90";

export default function ShopPage() {
  const { products, siteMediaList, getSiteMediaUrl } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category") || "All";
  const collectionLabel = searchParams.get("collection") || "";
  const [heroImage, setHeroImage] = useState(defaultHeroImage);

  const pageMeta = useMemo(
    () =>
      getShopPageMeta({
        category: selectedCategory,
        collectionLabel,
        siteMediaList,
      }),
    [selectedCategory, collectionLabel, siteMediaList]
  );

  useEffect(() => {
    if (pageMeta.imageKey) {
      setHeroImage(getSiteMediaUrl(pageMeta.imageKey) || defaultHeroImage);
      return;
    }
    setHeroImage(defaultHeroImage);
  }, [pageMeta.imageKey, getSiteMediaUrl]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === "All") return products;
    return products.filter((product) => product.category === selectedCategory);
  }, [products, selectedCategory]);

  const handleCategorySelect = (category) => {
    if (category === "All") {
      setSearchParams({});
      return;
    }

    const matched = siteMediaList.find((item) => item.shop_category === category);
    const params = { category };
    if (matched?.label) {
      params.collection = matched.label;
    }
    setSearchParams(params);
  };

  return (
    <>
      <PageHero
        eyebrow="Shop"
        title={pageMeta.title}
        text={pageMeta.text}
        image={heroImage}
      />
      <section className="section catalog page-section">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Shop", to: "/shop" },
            ...(pageMeta.breadcrumb !== "Shop" ? [{ label: pageMeta.breadcrumb }] : []),
          ]}
        />
        <div className="catalog-heading">
          <div>
            <p>{pageMeta.title}</p>
            <h2>{visibleProducts.length} Products</h2>
          </div>
          <CatalogFilters
            selectedCategory={selectedCategory}
            onSelect={handleCategorySelect}
          />
        </div>
        <div className="product-grid catalog-grid">
          {visibleProducts.length === 0 ? (
            <p className="catalog-empty">No products in this collection yet.</p>
          ) : (
            visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </section>
    </>
  );
}
