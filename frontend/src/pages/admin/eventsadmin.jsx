import React, { useState } from "react";
import api from "../../services/api";
import { BilingualField, inputClass } from "../../components/formparts";
import { useApiList } from "../../hooks/useapilist";
import { useFeedback } from "../../components/admin/feedback";
import { PageHeader, EmptyState } from "../../components/admin/adminui";

const emptyForm = {
  titleEn: "",
  titleBn: "",
  descriptionEn: "",
  descriptionBn: "",
  date: "",
  categoryEn: "",
  categoryBn: ""
};

const EventsAdmin = () => {
  const { confirm, notify } = useFeedback();
  const { items: events, loading, reload: loadEvents } = useApiList("/events");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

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
    if (!(await confirm("Delete this event? This can't be undone."))) return;
    try {
      await api.delete(`/events/${id}`);
      loadEvents();
    } catch (err) {
      notify(err.response?.data?.message || "Failed to delete event");
    }
  };

  return (
    <div>
      <PageHeader title="Manage Events">
        Type in one language and leave the other blank — it will be auto-translated as a draft.
        Category is free text (e.g. "Sports Day", "Exam", "Holiday").
      </PageHeader>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl p-5 mb-8 flex flex-col gap-3 max-w-xl shadow-sm"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Event" : "Add Event"}
        </h2>

        <BilingualField form={form} onChange={handleChange} name="title"
          enLabel="Title (English)" bnLabel="Title (Bengali) — optional" enRequired />

        <BilingualField form={form} onChange={handleChange} name="description"
          enLabel="Description (English)" bnLabel="Description (Bengali) — optional" rows={3} />

        <input
          type="date"
          name="date"
          value={form.date}
          onChange={handleChange}
          required
          className={inputClass}
        />

        <BilingualField form={form} onChange={handleChange} name="category"
          enLabel="Category (English, e.g. Sports Day)" bnLabel="Category (Bengali) — optional" enRequired />

        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded-lg px-4 py-2 hover:bg-primary-dark transition-colors font-medium shadow-sm dark:hover:bg-accent"
          >
            {editingId ? "Update Event" : "Add Event"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="border border-border-light dark:border-border-dark rounded-lg px-4 py-2 text-text-light dark:text-text-dark"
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
        <EmptyState title="No events added yet." />
      )}

      {!loading && events.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-xl divide-y divide-border-light dark:divide-border-dark shadow-sm overflow-hidden">
          {events.map((event) => (
            <div key={event._id} className="px-4 py-3 flex items-center justify-between gap-4 transition-colors hover:bg-background-light/60 dark:hover:bg-background-dark/60">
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
                  className="text-small border border-border-light dark:border-border-dark rounded-lg px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(event._id)}
                  className="text-small text-red-700 dark:text-red-400 border border-red-700 dark:border-red-400 rounded-lg px-3 py-1 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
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
