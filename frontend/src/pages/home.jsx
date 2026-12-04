import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../context/languagecontext";
import api, { API_ORIGIN } from "../services/api";
import { schoolContent } from "../content/schoolcontent";
import { homeContent } from "../content/homecontent";
import HeroSlideshow from "../components/home/heroslideshow";
import TopperTicker from "../components/layout/topperticker";

const resolveImage = (url) => (url && url.startsWith("/uploads") ? `${API_ORIGIN}${url}` : url);

// Photos in the Gallery album named "hero" feed the slideshow instead of the gallery grid
const isHero = (item) => (item.album || "").toLowerCase() === "hero";

const Home = () => {
  const { t } = useTranslation();
  const { lang, pick } = useLanguage();
  const school = schoolContent[lang] || schoolContent.en;
  const home = homeContent[lang] || homeContent.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);

  useEffect(() => {
    api
      .get("/notices")
      .then((res) => setNotices(res.data.slice(0, 5)))
      .catch(() => setNotices([]));

    api
      .get("/events")
      .then((res) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        setEvents(res.data.filter((e) => new Date(e.date) >= today).slice(0, 3));
      })
      .catch(() => setEvents([]));

    api
      .get("/gallery")
      .then((res) => setGalleryItems(res.data))
      .catch(() => setGalleryItems([]));
  }, []);

  const slides = galleryItems.filter(isHero).slice(0, 4);
  const previewPhotos = galleryItems.filter((item) => !isHero(item)).slice(0, 6);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  const cardClass =
    "bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg";
  const sectionHeadingClass = `text-h2 text-primary dark:text-primary-light mb-5 text-center ${fontClass}`;
  const linkClass = "text-small text-accent-text dark:text-accent hover:underline";

  return (
    <div className={fontClass}>
      {/* 1. Hero slideshow */}
      <HeroSlideshow
        slides={slides}
        title={t("school.name")}
        tagline={t("school.tagline")}
        applyLabel={home.hero.apply}
        noticesLabel={home.hero.notices}
        fontClass={fontClass}
      />

      {/* 2. Quick facts */}
      <section className="max-w-4xl mx-auto px-6 mt-8">
        <div className={`${cardClass} grid grid-cols-3 divide-x divide-border-light dark:divide-border-dark`}>
          {home.stats.map((stat) => (
            <div key={stat.label} className="p-4 text-center">
              <p className={`text-lg sm:text-h2 text-primary dark:text-primary-light break-words ${fontClass}`}>
                {stat.value}
              </p>
              <p className="text-small text-text-muted-light dark:text-text-muted-dark">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Welcome + Director's message */}
      <section className="max-w-6xl mx-auto px-6 mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`${cardClass} p-6 flex flex-col`}>
          <h2 className={`text-h3 text-primary dark:text-primary-light mb-3 ${fontClass}`}>{home.welcome.heading}</h2>
          <p className="text-body text-text-light dark:text-text-dark leading-relaxed flex-1">
            {school.about.paragraphs[0]}
          </p>
          <Link to="/about" className={`${linkClass} mt-4`}>
            {home.welcome.readMore}
          </Link>
        </div>

        <div className={`${cardClass} p-6 flex flex-col`}>
          <h2 className={`text-h3 text-primary dark:text-primary-light mb-3 ${fontClass}`}>{school.director.heading}</h2>
          <blockquote className="text-body text-text-light dark:text-text-dark leading-relaxed italic flex-1">
            “{home.welcome.directorExcerpt}”
          </blockquote>
          <p className="text-small text-accent-text dark:text-accent mt-3">— {school.director.signature}</p>
          <Link to="/about" className={`${linkClass} mt-2`}>
            {home.welcome.directorReadMore}
          </Link>
        </div>
      </section>

      {/* 4. Latest notices + upcoming events */}
      <section className="max-w-6xl mx-auto px-6 mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${cardClass} p-6`}>
          <h2 className={`text-h3 text-primary dark:text-primary-light mb-3 ${fontClass}`}>{home.notices.heading}</h2>
          {notices.length === 0 && (
            <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
          )}
          <div className="divide-y divide-border-light dark:divide-border-dark">
            {notices.map((notice) => (
              <Link key={notice._id} to="/notices" className="flex gap-3 py-2 hover:opacity-80">
                <span className="text-small text-text-muted-light dark:text-text-muted-dark whitespace-nowrap w-28 shrink-0">
                  {formatDate(notice.datePosted)}
                </span>
                <span className="text-small text-text-light dark:text-text-dark">{pick(notice.title)}</span>
              </Link>
            ))}
          </div>
          <Link to="/notices" className={`${linkClass} inline-block mt-3`}>
            {home.notices.viewAll}
          </Link>
        </div>

        <div className={`${cardClass} p-6`}>
          <h2 className={`text-h3 text-primary dark:text-primary-light mb-3 ${fontClass}`}>{home.events.heading}</h2>
          {events.length === 0 && (
            <p className="text-small text-text-muted-light dark:text-text-muted-dark">{t("common.noData")}</p>
          )}
          <div className="divide-y divide-border-light dark:divide-border-dark">
            {events.map((event) => (
              <Link key={event._id} to="/events" className="flex gap-3 py-2 hover:opacity-80">
                <span className="text-small text-text-muted-light dark:text-text-muted-dark whitespace-nowrap w-28 shrink-0">
                  {formatDate(event.date)}
                </span>
                <span className="text-small text-text-light dark:text-text-dark">
                  {pick(event.title)}
                  {pick(event.category) && (
                    <span className="text-text-muted-light dark:text-text-muted-dark"> — {pick(event.category)}</span>
                  )}
                </span>
              </Link>
            ))}
          </div>
          <Link to="/events" className={`${linkClass} inline-block mt-3`}>
            {home.events.viewAll}
          </Link>
        </div>
      </section>

      {/* 5. Our achievers (existing topper cards; hides itself when there are none) */}
      <div className="max-w-6xl mx-auto mt-4">
        <TopperTicker />
      </div>

      {/* 6. Facilities */}
      <section className="max-w-6xl mx-auto px-6 mt-8">
        <h2 className={sectionHeadingClass}>{school.facilities.heading}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {school.facilities.items.map((item) => (
            <div key={item.title} className={`${cardClass} p-5`}>
              <h3 className={`text-h3 text-primary dark:text-primary-light mb-2 ${fontClass}`}>{item.title}</h3>
              <p className="text-small text-text-light dark:text-text-dark leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Gallery preview (hidden until there are photos) */}
      {previewPhotos.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 mt-10">
          <h2 className={sectionHeadingClass}>{home.gallery.heading}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {previewPhotos.map((item) => (
              <Link key={item._id} to="/gallery">
                <img loading="lazy" decoding="async"
                  src={resolveImage(item.imageUrl)}
                  alt={pick(item.caption)}
                  className="w-full h-32 object-cover rounded-lg border border-border-light dark:border-border-dark"
                />
              </Link>
            ))}
          </div>
          <div className="text-center mt-4">
            <Link to="/gallery" className={linkClass}>
              {home.gallery.viewAll}
            </Link>
          </div>
        </section>
      )}

      {/* 8. Contact strip */}
      <section className="mt-12 bg-primary dark:bg-primary-dark text-white">
        <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-small opacity-80 mb-1">{school.contact.addressLabel}</p>
            <p className="text-body">{school.contact.address}</p>
          </div>
          <div>
            <p className="text-small opacity-80 mb-1">{school.contact.phonesLabel}</p>
            {school.contact.phones.map((phone) => (
              <p key={phone.tel} className="text-body">
                <a href={`tel:${phone.tel}`} className="hover:underline">
                  {phone.display}
                </a>{" "}
                <span className="opacity-80">({phone.role})</span>
              </p>
            ))}
          </div>
          <div>
            <p className="text-small opacity-80 mb-1">{school.contact.emailLabel}</p>
            <a href={`mailto:${school.contact.email}`} className="text-body hover:underline break-all">
              {school.contact.email}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
