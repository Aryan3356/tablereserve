"use client";
import { useEffect, useState } from "react";
import { getWaitlist, addToWaitlist, updateWaitlistStatus, removeFromWaitlist } from "../../lib/api";

export default function WaitlistPage() {
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ customerName: "", customerPhone: "", guests: 2, notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    getWaitlist()
      .then(setWaitlist)
      .catch(console.error)
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async () => {
    setError("");
    if (!form.customerName || !form.customerPhone) return setError("Name and phone are required.");
    setSubmitting(true);
    try {
      const entry = await addToWaitlist({ ...form, guests: +form.guests });
      setWaitlist((prev) => [...prev, entry]);
      setForm({ customerName: "", customerPhone: "", guests: 2, notes: "" });
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await updateWaitlistStatus(id, status);
      load();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRemove = async (id) => {
    if (!confirm("Remove from waitlist?")) return;
    try {
      await removeFromWaitlist(id);
      setWaitlist((prev) => prev.filter((entry) => entry.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="text-center py-20 text-stone-400">Loading waitlist...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-800">Waitlist</h1>
          <p className="text-stone-500 text-sm mt-0.5">{waitlist.length} group{waitlist.length !== 1 ? "s" : ""} waiting</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">
          {showForm ? "Cancel" : "+ Add to Waitlist"}
        </button>
      </div>

      {showForm && (
        <div className="card mb-6 bg-brand-50 border-brand-200">
          <h2 className="font-semibold text-brand-800 mb-4">New Waitlist Entry</h2>
          {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg mb-3">{error}</div>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="label">Name *</label>
              <input className="input" placeholder="Guest name" value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} />
            </div>
            <div>
              <label className="label">Phone *</label>
              <input className="input" placeholder="+91 98765 43210" value={form.customerPhone} onChange={(event) => setForm({ ...form, customerPhone: event.target.value })} />
            </div>
            <div>
              <label className="label">Guests</label>
              <select className="input" value={form.guests} onChange={(event) => setForm({ ...form, guests: event.target.value })}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                  <option key={count} value={count}>{count}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Notes</label>
              <input className="input" placeholder="Any preferences..." value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            </div>
          </div>
          <button onClick={handleAdd} disabled={submitting} className="btn-primary mt-4 text-sm">
            {submitting ? "Adding..." : "Add to Waitlist"}
          </button>
        </div>
      )}

      {waitlist.length === 0 ? (
        <div className="text-center py-20 text-stone-400">Waitlist is empty.</div>
      ) : (
        <div className="space-y-3">
          {waitlist.map((entry) => (
            <div key={entry.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 font-display font-bold text-lg flex items-center justify-center">
                  {entry.position}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-stone-800">{entry.customerName}</p>
                    <span className={`badge-${entry.status}`}>{entry.status}</span>
                  </div>
                  <p className="text-sm text-stone-500">
                    {entry.customerPhone} | {entry.guests} guests
                    {entry.estimatedWaitMinutes > 0 && ` | ~${entry.estimatedWaitMinutes} min wait`}
                    {entry.notes && ` | ${entry.notes}`}
                  </p>
                  <p className="text-xs text-stone-400">
                    Joined {new Date(entry.joinedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                {entry.status === "waiting" && (
                  <button onClick={() => handleStatus(entry.id, "notified")} className="btn-secondary text-xs py-1">
                    Notify
                  </button>
                )}
                {entry.status === "notified" && (
                  <button onClick={() => handleStatus(entry.id, "seated")} className="btn-primary text-xs py-1">
                    Seat
                  </button>
                )}
                {["waiting", "notified"].includes(entry.status) && (
                  <button onClick={() => handleStatus(entry.id, "left")} className="btn-secondary text-xs py-1">
                    Left
                  </button>
                )}
                <button onClick={() => handleRemove(entry.id)} className="text-xs text-red-400 hover:text-red-600">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
