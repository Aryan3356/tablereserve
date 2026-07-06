"use client";
import { useEffect, useState } from "react";
import { getTables, updateTableStatus, getReservations } from "../../lib/api";

const STATUSES = ["available", "occupied", "reserved", "maintenance"];
const ACTIVE_STATUSES = ["confirmed", "seated"];

const allowedStatusChanges = (table, hasActiveReservation) => {
  switch (table.status) {
    case "available":
      return hasActiveReservation ? ["occupied", "reserved", "maintenance"] : ["maintenance"];
    case "reserved":
      return ["occupied"];
    case "occupied":
    case "maintenance":
      return ["available"];
    default:
      return [];
  }
};

const getActiveReservationForTable = (tableId, reservations) =>
  reservations.find((r) => r.tableId === tableId && ACTIVE_STATUSES.includes(r.status));

export default function TablesPage() {
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    try {
      const [tableData, reservationData] = await Promise.all([getTables(), getReservations()]);
      setTables(tableData);
      setReservations(reservationData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    setUpdating(id);
    try {
      const updated = await updateTableStatus(id, status);
      setTables((prev) => prev.map((table) => (table.id === updated.id ? updated : table)));
    } catch (error) {
      alert(error.message);
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === "all" ? tables : tables.filter((table) => table.status === filter);

  if (loading) return <div className="text-center py-20 text-stone-400">Loading tables...</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-bold text-stone-800">Tables</h1>
        <div className="flex gap-1 bg-stone-100 rounded-lg p-1">
          {["all", ...STATUSES].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1 text-xs font-semibold rounded-md capitalize transition-colors
                ${filter === status ? "bg-white shadow text-stone-800" : "text-stone-500 hover:text-stone-700"}`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((table) => {
          const hasActiveReservation = !!getActiveReservationForTable(table.id, reservations);
          return (
            <div key={table.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-stone-800">Table {table.number}</h2>
                  <p className="text-stone-400 text-sm">{table.location} | {table.capacity} seats</p>
                </div>
                <span className={`badge-${table.status}`}>{table.status}</span>
              </div>

              <div className="mt-4">
                <p className="text-xs font-medium text-stone-500 mb-2">Change status</p>
                <div className="flex flex-wrap gap-2">
                  {allowedStatusChanges(table, hasActiveReservation).map((status) => (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(table.id, status)}
                      disabled={updating === table.id}
                      className="px-2.5 py-1 text-xs font-semibold border border-stone-200 rounded-lg hover:bg-stone-50 disabled:opacity-50 capitalize"
                    >
                      {status}
                    </button>
                  ))}
                </div>
                {table.status === "available" && !hasActiveReservation && (
                  <p className="text-xs text-stone-400 mt-2">
                    No active reservations. Manual status changes are limited.
                  </p>
                )}
                {table.status === "reserved" && (
                  <p className="text-xs text-yellow-700 mt-2">
                    This table is booked. Use "Occupied" when the party arrives.
                  </p>
                )}
                {table.status === "maintenance" && (
                  <p className="text-xs text-stone-500 mt-2">
                    Maintenance tables can only be returned to available.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 text-stone-400">No tables with status "{filter}".</div>
      )}
    </div>
  );
}
