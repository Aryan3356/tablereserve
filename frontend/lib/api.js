const BASE = "http://localhost:5000/api";

async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

const params = (values) => {
  const query = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.set(key, value);
    }
  });
  const text = query.toString();
  return text ? `?${text}` : "";
};

// Tables
export const getTables = () => apiFetch("/tables");
export const getAvailableTables = (date, time, guests) =>
  apiFetch(`/tables/available${params({ date, time, guests })}`);
export const updateTableStatus = (id, status) =>
  apiFetch(`/tables/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });

// Reservations
export const getReservations = (date = "", status = "") =>
  apiFetch(`/reservations${params({ date, status })}`);
export const getReservation = (id) => apiFetch(`/reservations/${id}`);
export const createReservation = (data) =>
  apiFetch("/reservations", { method: "POST", body: JSON.stringify(data) });
export const updateReservationStatus = (id, status) =>
  apiFetch(`/reservations/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const deleteReservation = (id) =>
  apiFetch(`/reservations/${id}`, { method: "DELETE" });

// Waitlist
export const getWaitlist = () => apiFetch("/waitlist");
export const addToWaitlist = (data) =>
  apiFetch("/waitlist", { method: "POST", body: JSON.stringify(data) });
export const updateWaitlistStatus = (id, status) =>
  apiFetch(`/waitlist/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
export const removeFromWaitlist = (id) =>
  apiFetch(`/waitlist/${id}`, { method: "DELETE" });
