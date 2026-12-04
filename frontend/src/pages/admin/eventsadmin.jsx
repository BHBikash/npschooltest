import React, { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = {
  titleEn: "",
  titleBn: "",
  descriptionEn: "",
  descriptionBn: "",
  date: "",
  categoryEn: "",
  categoryBn: ""
};

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const EventsAdmin = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadEvents = () => {
    setLoading(true);
    api
      .get("/events")
      .then((res) => setEvents(res.data))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      title: { en: form.titleEn, bn: form.titleBn },
      description: { en: form.descriptionEn, bn: form.descriptionBn },
      date: form.date,
      category: { en: form.categoryEn, bn: form.categoryBn }
    };

    try {
      if (editingId) {
        await api.put(`/events/${editingId}`, payload);
      } else {
        await api.post("/events", payload);
      }
      resetForm();
      loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save event");
    }
  };

  const handleEdit = (event) => {
    setEditingId(event._id);
    setForm({
      titleEn: event.title?.en || "",
      titleBn: event.title?.bn || "",
      descriptionEn: event.description?.en || "",
      descriptionBn: event.description?.bn || "",
      date: event.date ? event.date.substring(0, 10) : "",
      categoryEn: event.category?.en || "",
      categoryBn: event.category?.bn || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event? This can't be undone.")) return;
    try {
      await api.delete(`/events/${id}`);
      loadEvents();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete event");
    }
  };

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Manage Events</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Type in one language and leave the other blank — it will be auto-translated as a draft.
        Category is free text (e.g. "Sports Day", "Exam", "Holiday").
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-xl"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Event" : "Add Event"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="titleEn"
            value={form.titleEn}
            onChange={handleChange}
            placeholder="Title (English)"
            required
            className={inputClass}
          />
          <input
            name="titleBn"
            value={form.titleBn}
            onChange={handleChange}
            placeholder="Title (Bengali) — optional"
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea
            name="descriptionEn"
            value={form.descriptionEn}
            onChange={handleChange}
            placeholder="Description (English)"
            rows={3}
            className={inputClass}
          />
          <textarea
            name="descriptionBn"
            value={form.descriptionBn}
            onChange={handleChange}
            placeholder="Description (Bengali) — optional"
            rows={3}
            className={inputClass}
          />
        </div>

        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
          className={inputClass}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="categoryEn"
            value={form.categoryEn}
            onChange={handleChange}
            placeholder="Category (English, e.g. Sports Day)"
            required
            className={inputClass}
          />
          <input
            name="categoryBn"
            value={form.categoryBn}
            onChange={handleChange}
            placeholder="Category (Bengali) — optional"
            className={inputClass}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors"
          >
            {editingId ? "Update Event" : "Add Event"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="border border-border-light dark:border-border-dark rounded px-4 py-2 text-text-light dark:text-text-dark"
            >
              Cancel
            </button>
          )}
        </div>
        {error && <p className="text-small text-red-700 dark:text-red-400">{error}</p>}
      </form>

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Events</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && events.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No events added yet.</p>
      )}

      {!loading && events.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
          {events.map((event) => (
            <div key={event._id} className="px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-small text-text-light dark:text-text-dark font-medium">
                  {event.title?.en}{" "}
                  <span className="text-text-muted-light dark:text-text-muted-dark font-normal">
                    — {event.category?.en}
                  </span>
                </p>
                <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                  {new Date(event.date).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(event)}
                  className="text-small border border-border-light dark:border-border-dark rounded px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(event._id)}
                  className="text-small text-red-700 dark:text-red-400 border border-red-700 dark:border-red-400 rounded px-3 py-1 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventsAdmin;
