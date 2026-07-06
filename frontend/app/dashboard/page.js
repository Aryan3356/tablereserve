"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getTables, getReservations, getWaitlist } from "../../lib/api";

export default function DashboardPage() {
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    Promise.all([getTables(), getReservations(today), getWaitlist()])
      .then(([tableData, reservationData, waitlistData]) => {
        setTables(tableData);
        setReservations(reservationData);
        setWaitlist(waitlistData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [today]);

  if (loading) return <div className="text-center py-20 text-stone-400">Loading dashboard...</div>;

  const stats = {
    available: tables.filter((t) => t.status === "available").length,
    occupied: tables.filter((t) => t.status === "occupied").length,
    reserved: tables.filter((t) => t.status === "reserved").length,
  };

  const upcoming = reservations.filter((r) => ["confirmed", "seated"].includes(r.status)).slice(0, 6);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-stone-800">Dashboard</h1>
          <p className="text-stone-500 text-sm mt-0.5">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <Link href="/reservations/new" className="btn-primary text-sm">
          + New Reservation
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Available", value: stats.available, color: "text-green-600", bg: "bg-green-50" },
          { label: "Occupied", value: stats.occupied, color: "text-red-600", bg: "bg-red-50" },
          { label: "Reserved", value: stats.reserved, color: "text-yellow-600", bg: "bg-yellow-50" },
          { label: "Waitlist", value: waitlist.length, color: "text-orange-600", bg: "bg-orange-50" },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`card ${bg} border-0`}>
            <p className="text-stone-500 text-xs font-semibold uppercase tracking-wide mb-1">{label}</p>
            <p className={`font-display text-4xl font-bold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="card mb-6">
        <h2 className="font-semibold text-stone-700 mb-4">Floor Map</h2>
        <div className="grid grid-cols-5 gap-2">
          {tables.map((table) => (
            <div
              key={table.id}
              className={`rounded-lg p-2 text-center text-xs font-medium border-2 transition-colors
                ${table.status === "available" ? "bg-green-50 border-green-300 text-green-700"
                : table.status === "occupied" ? "bg-red-50 border-red-300 text-red-700"
                : table.status === "reserved" ? "bg-yellow-50 border-yellow-300 text-yellow-700"
                : "bg-stone-100 border-stone-300 text-stone-500"}`}
            >
              <div className="font-bold">T{table.number}</div>
              <div className="text-[10px]">{table.capacity}p</div>
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-4 text-xs text-stone-500">
          {[
            ["bg-green-300", "Available"],
            ["bg-yellow-300", "Reserved"],
            ["bg-red-300", "Occupied"],
            ["bg-stone-300", "Maintenance"],
          ].map(([color, label]) => (
            <span key={label} className="flex items-center gap-1.5">
              <span className={`w-3 h-3 rounded ${color}`}></span>
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-stone-700">Today's Reservations</h2>
          <Link href="/reservations" className="text-sm text-brand-600 hover:underline">
            View all
          </Link>
        </div>
        {upcoming.length === 0 ? (
          <p className="text-stone-400 text-sm">No upcoming reservations today.</p>
        ) : (
          <div className="space-y-2">
            {upcoming.map((reservation) => (
              <div key={reservation.id} className="flex items-center justify-between py-2 border-b border-stone-100 last:border-0">
                <div>
                  <p className="font-medium text-sm text-stone-800">{reservation.customerName}</p>
                  <p className="text-xs text-stone-400">
                    {reservation.guests} guests | Table {reservation.table?.number} | {reservation.table?.location}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-stone-700">
                    {new Date(reservation.dateTime).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                  <span className={`badge-${reservation.status}`}>{reservation.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
