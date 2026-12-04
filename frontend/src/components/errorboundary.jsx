import React from "react";

const text = {
  en: {
    title: "Something went wrong",
    body: "Please reload the page. If the problem continues, try again a little later.",
    button: "Reload page"
  },
  bn: {
    title: "কিছু একটা সমস্যা হয়েছে",
    body: "অনুগ্রহ করে পৃষ্ঠাটি রিলোড করুন। সমস্যা থাকলে কিছুক্ষণ পরে আবার চেষ্টা করুন।",
    button: "রিলোড করুন"
  }
};

// Catches a crash anywhere below it and shows a plain message instead of a blank page.
// (Has to be a class component — React has no hook for this.)
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { crashed: false };
  }

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info);
  }

  render() {
    if (!this.state.crashed) return this.props.children;

    const c = text[document.documentElement.lang === "bn" ? "bn" : "en"];
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-light dark:bg-background-dark p-6 text-center">
        <div className="max-w-md">
          <h1 className="text-h2 text-primary dark:text-primary-light mb-3">{c.title}</h1>
          <p className="text-body text-text-muted-light dark:text-text-muted-dark mb-6">{c.body}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-5 py-2 hover:bg-primary-dark dark:hover:bg-accent transition-colors"
          >
            {c.button}
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
