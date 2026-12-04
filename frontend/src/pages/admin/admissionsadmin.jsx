import React, { useEffect, useState } from "react";
import api from "../../services/api";

const inputClass =
  "border border-border-light dark:border-border-dark rounded px-3 py-2 bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark placeholder-text-muted-light dark:placeholder-text-muted-dark focus:outline-none focus:border-primary dark:focus:border-primary-light";

const formatDateTime = (value) =>
  new Date(value).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const toDateInput = (value) => (value ? value.substring(0, 10) : "");

const ApplicationCard = ({ application, onChanged, onDeleted }) => {
  const [visitDate, setVisitDate] = useState(toDateInput(application.visitDate));
  const [remarks, setRemarks] = useState(application.remarks || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const dirty =
    visitDate !== toDateInput(application.visitDate) || remarks !== (application.remarks || "");

  const send = async (payload) => {
    setBusy(true);
    setError("");
    try {
      const res = await api.put(`/admissions/${application._id}`, payload);
      onChanged(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setBusy(false);
    }
  };

  const toggleContacted = () => send({ contacted: !application.contacted });
  const saveNote = () => send({ visitDate: visitDate || null, remarks });

  const handleDelete = async () => {
    if (!window.confirm(`Delete the application from ${application.applicantName}? This can't be undone.`)) return;
    setBusy(true);
    setError("");
    try {
      await api.delete(`/admissions/${application._id}`);
      onDeleted(application._id);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete");
      setBusy(false);
    }
  };

  return (
    <div
      className={`bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark rounded-lg p-4 border-l-4 ${
        application.contacted ? "border-l-green-600" : "border-l-accent"
      }`}
    >
      <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
        <div>
          <p className="text-h3 text-text-light dark:text-text-dark">{application.applicantName}</p>
          <p className="text-small text-text-muted-light dark:text-text-muted-dark">
            {application.gradeAppliedFor} • Applied {formatDateTime(application.submittedAt)} • Form filled in{" "}
            {application.language === "bn" ? "Bengali" : "English"}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {application.contacted ? (
            <span className="text-small text-green-700 dark:text-green-400">
              ✓ Contacted {formatDateTime(application.contactedAt)}
              {application.contactedBy ? ` by ${application.contactedBy}` : ""}
            </span>
          ) : (
            <span className="text-small text-amber-700 dark:text-amber-400">Not contacted yet</span>
          )}
          <button
            type="button"
            onClick={toggleContacted}
            disabled={busy}
            className={`text-small rounded px-3 py-1 transition-colors disabled:opacity-50 ${
              application.contacted
                ? "border border-border-light dark:border-border-dark text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light"
                : "bg-primary dark:bg-primary-light text-white dark:text-background-dark hover:bg-primary-dark"
            }`}
          >
            {application.contacted ? "Undo" : "Mark as contacted"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-small text-text-light dark:text-text-dark mb-3">
        <p>
          <span className="text-text-muted-light dark:text-text-muted-dark">Guardian: </span>
          {application.guardianName}
        </p>
        <p>
          <span className="text-text-muted-light dark:text-text-muted-dark">Contact: </span>
          <a href={`tel:${application.contact}`} className="text-accent-text dark:text-accent hover:underline">
            {application.contact}
          </a>
        </p>
        {application.submittedBy && (
          <p className="md:col-span-2">
            <span className="text-text-muted-light dark:text-text-muted-dark">Submitted on the student's behalf by: </span>
            {application.submittedBy}
          </p>
        )}
        {application.address && (
          <p className="md:col-span-2">
            <span className="text-text-muted-light dark:text-text-muted-dark">Address: </span>
            {application.address}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[190px_1fr_auto] gap-2 items-end">
        <label className="text-small text-text-muted-light dark:text-text-muted-dark">
          Guardian will visit on
          <input
            type="date"
            value={visitDate}
            onChange={(e) => setVisitDate(e.target.value)}
            className={`${inputClass} w-full mt-1`}
          />
        </label>
        <label className="text-small text-text-muted-light dark:text-text-muted-dark">
          Note
          <input
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="e.g. Will bring the birth certificate"
            maxLength={500}
            className={`${inputClass} w-full mt-1`}
          />
        </label>
        <button
          type="button"
          onClick={saveNote}
          disabled={!dirty || busy}
          className="bg-primary dark:bg-primary-light text-white dark:text-background-dark rounded px-4 py-2 hover:bg-primary-dark transition-colors disabled:opacity-50"
        >
          Save
        </button>
      </div>

      {application.visitDate && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark mt-2">
          Visit planned: {formatDate(application.visitDate)}
        </p>
      )}

      <div className="flex items-center justify-between mt-3">
        {error ? <p className="text-small text-red-700 dark:text-red-400">{error}</p> : <span />}
        <button
          type="button"
          onClick={handleDelete}
          disabled={busy}
          className="text-small text-red-700 dark:text-red-400 border border-red-700 dark:border-red-400 rounded px-3 py-1 hover:bg-red-50 dark:hover:bg-red-950 transition-colors disabled:opacity-50"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "new", label: "Not contacted" },
  { key: "contacted", label: "Contacted" }
];

const AdmissionsAdmin = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api
      .get("/admissions")
      .then((res) => setApplications(res.data))
      .catch(() => setApplications([]))
      .finally(() => setLoading(false));
  }, []);

  const handleChanged = (updated) =>
    setApplications((prev) => prev.map((a) => (a._id === updated._id ? updated : a)));

  const handleDeleted = (id) => setApplications((prev) => prev.filter((a) => a._id !== id));

  const counts = {
    all: applications.length,
    new: applications.filter((a) => !a.contacted).length,
    contacted: applications.filter((a) => a.contacted).length
  };

  const query = search.trim().toLowerCase();
  const visible = applications.filter((a) => {
    if (filter === "new" && a.contacted) return false;
    if (filter === "contacted" && !a.contacted) return false;
    if (!query) return true;
    return [a.applicantName, a.guardianName, a.contact, a.gradeAppliedFor, a.submittedBy]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  return (
    <div>
      <h1 className="text-h1 text-primary dark:text-primary-light mb-2">Admissions</h1>
      <p className="text-text-muted-light dark:text-text-muted-dark mb-4">
        Applications from the public form appear here, newest first. Call the guardian, then mark the application as
        contacted. You can also note the date a guardian plans to visit.
      </p>

      <div className="flex flex-wrap gap-2 mb-4">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`text-small px-3 py-1 rounded transition-colors ${
              filter === f.key
                ? "bg-primary dark:bg-primary-light text-white dark:text-background-dark"
                : "border border-border-light dark:border-border-dark text-text-light dark:text-text-dark hover:border-primary dark:hover:border-primary-light"
            }`}
          >
            {f.label} ({counts[f.key]})
          </button>
        ))}
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name, guardian, phone, or class"
        className={`${inputClass} w-full max-w-md mb-6`}
      />

      {loading && <p className="text-small text-text-muted-light dark:text-text-muted-dark">Loading...</p>}

      {!loading && visible.length === 0 && (
        <p className="text-small text-text-muted-light dark:text-text-muted-dark">No applications found.</p>
      )}

      <div className="flex flex-col gap-4 max-w-4xl">
        {visible.map((application) => (
          <ApplicationCard
            key={application._id}
            application={application}
            onChanged={handleChanged}
            onDeleted={handleDeleted}
          />
        ))}
      </div>
    </div>
  );
};

export default AdmissionsAdmin;
