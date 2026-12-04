import React, { useEffect, useState } from "react";
import api from "../../services/api";

const emptyForm = {
  routeNameEn: "",
  routeNameBn: "",
  vehicleNumber: "",
  timing: "",
  stops: [{ en: "", bn: "" }],
  staffName: "",
  staffContact: ""
};

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const TransportationAdmin = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const loadRoutes = () => {
    setLoading(true);
    api
      .get("/routes")
      .then((res) => setRoutes(res.data))
      .catch(() => setRoutes([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadRoutes();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleStopChange = (index, field, value) => {
    const updated = [...form.stops];
    updated[index] = { ...updated[index], [field]: value };
    setForm({ ...form, stops: updated });
  };

  const addStop = () => setForm({ ...form, stops: [...form.stops, { en: "", bn: "" }] });

  const removeStop = (index) => {
    if (form.stops.length === 1) return; // keep at least one row
    setForm({ ...form, stops: form.stops.filter((_, i) => i !== index) });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const payload = {
      routeName: { en: form.routeNameEn, bn: form.routeNameBn },
      vehicleNumber: form.vehicleNumber,
      timing: form.timing,
      stops: form.stops.filter((s) => s.en.trim() !== ""), // drop empty rows
      assignedStaff: { name: form.staffName, contact: form.staffContact }
    };

    try {
      if (editingId) {
        await api.put(`/routes/${editingId}`, payload);
      } else {
        await api.post("/routes", payload);
      }
      resetForm();
      loadRoutes();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save route");
    }
  };

  const handleEdit = (route) => {
    setEditingId(route._id);
    setForm({
      routeNameEn: route.routeName?.en || "",
      routeNameBn: route.routeName?.bn || "",
      vehicleNumber: route.vehicleNumber || "",
      timing: route.timing || "",
      stops: route.stops?.length ? route.stops : [{ en: "", bn: "" }],
      staffName: route.assignedStaff?.name || "",
      staffContact: route.assignedStaff?.contact || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this route? This can't be undone.")) return;
    try {
      await api.delete(`/routes/${id}`);
      loadRoutes();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete route");
    }
  };

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Manage Transportation</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-6">
        Route name and stops are entered manually in both languages — these aren't auto-translated.
      </p>

      <form
        onSubmit={handleSubmit}
        className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 mb-8 flex flex-col gap-3 max-w-xl"
      >
        <h2 className="text-h3 text-primary dark:text-primary-light">
          {editingId ? "Edit Route" : "Add Route"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="routeNameEn"
            value={form.routeNameEn}
            onChange={handleChange}
            placeholder="Route Name (English)"
            required
            className={inputClass}
          />
          <input
            name="routeNameBn"
            value={form.routeNameBn}
            onChange={handleChange}
            placeholder="Route Name (Bengali)"
            required
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="vehicleNumber"
            value={form.vehicleNumber}
            onChange={handleChange}
            placeholder="Vehicle Number"
            required
            className={inputClass}
          />
          <input
            name="timing"
            value={form.timing}
            onChange={handleChange}
            placeholder="Timing (e.g. 7:00 AM - 7:30 AM)"
            required
            className={inputClass}
          />
        </div>

        {/* Dynamic stops list */}
        <div>
          <label className="text-small text-text-muted-light dark:text-text-muted-dark block mb-1">
            Stops (English + Bengali)
          </label>
          <div className="flex flex-col gap-2">
            {form.stops.map((stop, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2">
                <input
                  value={stop.en}
                  onChange={(e) => handleStopChange(index, "en", e.target.value)}
                  placeholder={`Stop ${index + 1} (English)`}
                  className={inputClass}
                />
                <input
                  value={stop.bn}
                  onChange={(e) => handleStopChange(index, "bn", e.target.value)}
                  placeholder={`Stop ${index + 1} (Bengali)`}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => removeStop(index)}
                  disabled={form.stops.length === 1}
                  className="text-small text-red-700 dark:text-red-400 border border-red-700 dark:border-red-400 rounded px-3 py-1 disabled:opacity-30"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addStop}
            className="text-small border border-border-light dark:border-border-dark rounded px-3 py-1 text-text-light dark:text-text-dark mt-2 hover:border-primary dark:hover:border-primary-light transition-colors"
          >
            + Add Stop
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <input
            name="staffName"
            value={form.staffName}
            onChange={handleChange}
            placeholder="Driver/Attendant Name"
            required
            className={inputClass}
          />
          <input
            name="staffContact"
            value={form.staffContact}
            onChange={handleChange}
            placeholder="Contact Number"
            className={inputClass}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors"
          >
            {editingId ? "Update Route" : "Add Route"}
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

      <h2 className="text-h3 text-primary dark:text-primary-light mb-3">All Routes</h2>
      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && routes.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No routes yet.</p>
      )}

      {!loading && routes.length > 0 && (
        <div className="bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg divide-y divide-border-light dark:divide-border-dark">
          {routes.map((route) => (
            <div key={route._id} className="px-4 py-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-small text-text-light dark:text-text-dark font-medium">
                  {route.routeName?.en} — {route.vehicleNumber}
                </p>
                <p className="text-small text-text-muted-light dark:text-text-muted-dark">
                  {route.timing} • {route.stops?.length || 0} stops • {route.assignedStaff?.name}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => handleEdit(route)}
                  className="text-small border border-border-light dark:border-border-dark rounded px-3 py-1 text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(route._id)}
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

export default TransportationAdmin;
