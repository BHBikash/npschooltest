import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/languagecontext";

const text = {
  en: {
    title: "Page not found",
    body: "The page you are looking for doesn't exist or has moved.",
    home: "Go to the home page"
  },
  bn: {
    title: "পৃষ্ঠাটি পাওয়া যায়নি",
    body: "আপনি যে পৃষ্ঠাটি খুঁজছেন তা নেই অথবা সরানো হয়েছে।",
    home: "হোম পেজে যান"
  }
};

// Shown on the public site for any address that doesn't exist
const PageNotFound = () => {
  const { lang } = useLanguage();
  const c = text[lang] || text.en;
  const fontClass = lang === "bn" ? "font-bengali" : "";

  return (
    <div className={`max-w-xl mx-auto px-6 py-20 text-center ${fontClass}`}>
      <p className="text-h1 text-primary dark:text-primary-light mb-2">404</p>
      <h1 className={`text-h2 text-text-light dark:text-text-dark mb-3 ${fontClass}`}>{c.title}</h1>
      <p className="text-body text-text-muted-light dark:text-text-muted-dark mb-6">{c.body}</p>
      <Link
        to="/"
        className="inline-block bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-5 py-2 hover:bg-primary-dark dark:hover:bg-accent transition-colors"
      >
        {c.home}
      </Link>
    </div>
  );
};

export default PageNotFound;
