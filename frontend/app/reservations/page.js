"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getReservations, updateReservationStatus, deleteReservation } from "../../lib/api";

export default function ReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().slice(0, 10));
  const [statusFilter, setStatusFilter] = useState("");

  const load = () => {
    setLoading(true);
    getReservations(dateFilter, statusFilter)
      .then(setReservations)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [dateFilter, statusFilter]);

  const handleStatus = async (id, status) => {
    try {
      const updated = await updateReservationStatus(id, status);
      setReservations((prev) => prev.map((reservation) => (reservation.id === id ? { ...reservation, ...updated } : reservation)));
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this reservation?")) return;
    try {
      await deleteReservation(id);
      setReservations((prev) => prev.filter((reservation) => reservation.id !== id));
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-800">Reservations</h1>
        <Link href="/reservations/new" className="btn-primary text-sm">
          + New Reservation
        </Link>
      </div>

      <div className="card mb-4 flex flex-wrap gap-3">
        <div>
          <label className="label">Date</label>
          <input type="date" className="input w-auto" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
        </div>
        <div>
          <label className="label">Status</label>
          <select className="input w-auto" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All</option>
            {["confirmed", "seated", "completed", "cancelled", "no-show"].map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-stone-400">Loading...</div>
      ) : reservations.length === 0 ? (
        <div className="text-center py-20 text-stone-400">No reservations found.</div>
      ) : (
        <div className="space-y-3">
          {reservations.map((reservation) => (
            <div key={reservation.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className="font-semibold text-stone-800">{reservation.customerName}</h3>
                    <span className={`badge-${reservation.status}`}>{reservation.status}</span>
                  </div>
                  <p className="text-sm text-stone-500">
                    {reservation.customerPhone} | {reservation.guests} guests | Table {reservation.table?.number} ({reservation.table?.location})
                  </p>
                  <p className="text-sm text-stone-500 mt-0.5">
                    {new Date(reservation.dateTime).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    {reservation.notes && <span> | {reservation.notes}</span>}
                  </p>
                </div>
                <div className="flex flex-col gap-1.5 ml-4">
                  {reservation.status === "confirmed" && (
                    <button onClick={() => handleStatus(reservation.id, "seated")} className="btn-primary text-xs py-1">Seat</button>
                  )}
                  {reservation.status === "seated" && (
                    <button onClick={() => handleStatus(reservation.id, "completed")} className="btn-primary text-xs py-1">Complete</button>
                  )}
                  {reservation.status === "confirmed" && (
                    <button onClick={() => handleStatus(reservation.id, "cancelled")} className="btn-secondary text-xs py-1">Cancel</button>
                  )}
                  {reservation.status === "confirmed" && (
                    <button onClick={() => handleStatus(reservation.id, "no-show")} className="btn-secondary text-xs py-1">No-show</button>
                  )}
                  <button onClick={() => handleDelete(reservation.id)} className="text-xs text-red-400 hover:text-red-600 text-right">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
