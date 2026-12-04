import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import api, { API_ORIGIN } from "../services/api";

const resolveImage = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

// Photos in the "hero" album are used for the homepage slideshow, so they're left out here
const isHero = (item) => (item.album || "").toLowerCase() === "hero";

const Gallery = () => {
  const { t } = useTranslation();
  const { pick } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAlbum, setActiveAlbum] = useState("all");

  useEffect(() => {
    api
      .get("/gallery")
      .then((res) => setItems(res.data.filter((item) => !isHero(item))))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const albums = ["all", ...new Set(items.map((i) => i.album).filter(Boolean))];
  const filteredItems = activeAlbum === "all" ? items : items.filter((i) => i.album === activeAlbum);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-h1 text-primary dark:text-primary-light mb-6 text-center">{t("nav.gallery")}</h1>

      {loading && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.loading")}</p>
      )}

      {!loading && items.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
      )}

      {!loading && items.length > 0 && albums.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {albums.map((album) => (
            <button
              key={album}
              onClick={() => setActiveAlbum(album)}
              className={`text-small px-3 py-1 rounded transition-colors capitalize ${
                activeAlbum === album
                  ? "bg-primary dark:bg-primary-light text-white dark:text-background-dark"
                  : "border border-border-light dark:border-border-dark text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light"
              }`}
            >
              {album}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item._id}
            className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg overflow-hidden"
          >
            <img loading="lazy" decoding="async" src={resolveImage(item.imageUrl)} alt={pick(item.caption)} className="w-full h-32 object-cover" />
            {pick(item.caption) && (
              <p className="text-small text-text-light dark:text-text-dark p-2">{pick(item.caption)}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
