import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const FeedbackContext = createContext(null);

// Replaces the browser's own confirm() and alert() pop-ups in the admin panel with
// styled ones that match the site (and work properly with keyboards and screen readers).
//   const { confirm, notify } = useFeedback();
//   if (!(await confirm("Delete this notice?"))) return;
//   notify("Could not delete the notice");
export const FeedbackProvider = ({ children }) => {
  const [question, setQuestion] = useState(null); // { message, resolve }
  const [message, setMessage] = useState("");
  const cancelRef = useRef(null);

  const confirm = useCallback(
    (text) => new Promise((resolve) => setQuestion({ message: text, resolve })),
    []
  );
  const notify = useCallback((text) => setMessage(text), []);

  const answer = (value) => {
    question.resolve(value);
    setQuestion(null);
  };

  // The message disappears by itself
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => setMessage(""), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  // Keyboard: Escape cancels, and focus starts on the safe choice
  useEffect(() => {
    if (!question) return undefined;
    cancelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        question.resolve(false);
        setQuestion(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [question]);

  return (
    <FeedbackContext.Provider value={{ confirm, notify }}>
      {children}

      {question && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-label={question.message}
            className="w-full max-w-sm bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-5 shadow-lg"
          >
            <p className="text-body text-text-light dark:text-text-dark mb-5">{question.message}</p>
            <div className="flex justify-end gap-3">
              <button
                ref={cancelRef}
                type="button"
                onClick={() => answer(false)}
                className="text-small border border-border-light dark:border-border-dark rounded px-4 py-2 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => answer(true)}
                className="text-small bg-red-700 text-white rounded px-4 py-2 hover:bg-red-800 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {message && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-[100] max-w-sm bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg px-4 py-3 shadow-lg text-small text-text-light dark:text-text-dark"
        >
          {message}
          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss"
            className="ml-3 text-text-muted-light dark:text-text-muted-dark"
          >
            ✕
          </button>
        </div>
      )}
    </FeedbackContext.Provider>
  );
};

export const useFeedback = () => useContext(FeedbackContext);
