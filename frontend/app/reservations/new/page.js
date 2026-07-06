"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAvailableTables, createReservation } from "../../../lib/api";

export default function NewReservationPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [slot, setSlot] = useState({ date: "", time: "", guests: 2 });
  const [availableTables, setAvailableTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [form, setForm] = useState({ customerName: "", customerPhone: "", customerEmail: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchTables = async () => {
    setError("");
    if (!slot.date || !slot.time) return setError("Please select date and time.");
    setLoading(true);
    try {
      const tables = await getAvailableTables(slot.date, slot.time, slot.guests);
      setAvailableTables(tables);
      setSelectedTable(null);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    setError("");
    if (!selectedTable) return setError("Please select a table.");
    if (!form.customerName || !form.customerPhone) return setError("Name and phone are required.");
    setLoading(true);
    try {
      await createReservation({
        ...form,
        tableId: selectedTable.id,
        dateTime: `${slot.date}T${slot.time}`,
        guests: slot.guests,
      });
      router.push("/reservations");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="font-display text-3xl font-bold text-stone-800 mb-6">New Reservation</h1>

      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((item) => (
          <div key={item} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
              ${step >= item ? "bg-brand-500 text-white" : "bg-stone-200 text-stone-500"}`}
            >
              {item}
            </div>
            {item < 3 && <div className={`h-0.5 w-8 ${step > item ? "bg-brand-400" : "bg-stone-200"}`} />}
          </div>
        ))}
        <p className="ml-2 text-sm text-stone-500">
          {step === 1 ? "Choose date and time" : step === 2 ? "Pick a table" : "Your details"}
        </p>
      </div>

      {error && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">{error}</div>}

      {step === 1 && (
        <div className="card space-y-4">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              min={new Date().toISOString().slice(0, 10)}
              value={slot.date}
              onChange={(event) => setSlot({ ...slot, date: event.target.value })}
            />
          </div>
          <div>
            <label className="label">Time</label>
            <input type="time" className="input" value={slot.time} onChange={(event) => setSlot({ ...slot, time: event.target.value })} />
          </div>
          <div>
            <label className="label">Guests</label>
            <select className="input" value={slot.guests} onChange={(event) => setSlot({ ...slot, guests: +event.target.value })}>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((count) => (
                <option key={count} value={count}>{count} guest{count > 1 ? "s" : ""}</option>
              ))}
            </select>
          </div>
          <button onClick={searchTables} disabled={loading} className="btn-primary w-full">
            {loading ? "Searching..." : "Search Available Tables"}
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <button onClick={() => setStep(1)} className="text-sm text-stone-500 hover:text-stone-700 mb-4">Back</button>
          {availableTables.length === 0 ? (
            <div className="card text-center">
              <p className="text-stone-500">No tables available for {slot.guests} guests on {slot.date} at {slot.time}.</p>
              <button onClick={() => setStep(1)} className="btn-secondary mt-4 text-sm">Try another slot</button>
            </div>
          ) : (
            <div className="space-y-3">
              {availableTables.map((table) => (
                <button
                  key={table.id}
                  onClick={() => {
                    setSelectedTable(table);
                    setStep(3);
                  }}
                  className="card w-full text-left hover:border-brand-400 hover:bg-brand-50 transition-all"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-stone-800">Table {table.number}</p>
                      <p className="text-sm text-stone-500">{table.location} | {table.capacity} seats</p>
                    </div>
                    <span className="badge-available">available</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div>
          <button onClick={() => setStep(2)} className="text-sm text-stone-500 hover:text-stone-700 mb-4">Back</button>
          <div className="card bg-brand-50 border-brand-200 mb-4 text-sm text-brand-700">
            {slot.date} at {slot.time} | {slot.guests} guests | Table {selectedTable?.number} ({selectedTable?.location})
          </div>
          <div className="card space-y-4">
            <div>
              <label className="label">Full Name *</label>
              <input className="input" placeholder="John Smith" value={form.customerName} onChange={(event) => setForm({ ...form, customerName: event.target.value })} />
            </div>
            <div>
              <label className="label">Phone *</label>
              <input className="input" placeholder="+91 98765 43210" value={form.customerPhone} onChange={(event) => setForm({ ...form, customerPhone: event.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="john@example.com" value={form.customerEmail} onChange={(event) => setForm({ ...form, customerEmail: event.target.value })} />
            </div>
            <div>
              <label className="label">Special Requests</label>
              <textarea className="input" rows={3} placeholder="Allergies, seating preferences..." value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            </div>
            <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full">
              {loading ? "Booking..." : "Confirm Reservation"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
