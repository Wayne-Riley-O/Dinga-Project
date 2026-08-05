"use client";

import React, { useEffect, useState } from "react";
import { Edit, Save, XCircle } from "lucide-react";
import { getBookings, updateBooking } from "@/lib/booking-store";
import type { Booking } from "@/types";

const notifyAdminRefresh = () => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("dinga-data-changed"));
};

export default function BookingManager({ initial }: { initial: Booking[] }) {
  const [bookings, setBookings] = useState<Booking[]>(() => initial);

  useEffect(() => {
    setBookings(initial);
  }, [initial]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Partial<Booking>>({});

  const startEdit = (b: Booking) => {
    setEditingId(b.id);
    setDraft({ ...b });
  };
  const cancelEdit = () => {
    setEditingId(null);
    setDraft({});
  };
  const saveEdit = async (id: string) => {
    const currentBooking = bookings.find((booking) => booking.id === id);
    if (!currentBooking) return;

    const updates: Partial<Booking> = {};

    if (draft.pickupDate !== undefined) {
      updates.pickupDate = String(draft.pickupDate);
    }

    if (draft.returnDate !== undefined) {
      updates.returnDate = String(draft.returnDate);
    }

    if (draft.status !== undefined) {
      updates.status = draft.status as Booking["status"];
    }

    const updatedBooking = updateBooking(id, updates);

    if (updatedBooking) {
      setBookings(getBookings());
      notifyAdminRefresh();
    }

    setEditingId(null);
    setDraft({});
  };
  const updateField = (key: keyof Booking, value: any) => setDraft((d) => ({ ...d, [key]: value }));

  return (
    <div className="space-y-4">
      {bookings.map((b) => (
        <div key={b.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <p className="text-sm font-semibold text-cyan-300">{b.id}</p>
                <h3 className="text-lg font-semibold text-slate-900 truncate">{b.vehicleName}</h3>
              </div>

              {editingId === b.id ? (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <input
                    className="rounded-lg border p-2"
                    value={String(draft.pickupDate ?? b.pickupDate)}
                    onChange={(e) => updateField("pickupDate", e.target.value)}
                  />
                  <input
                    className="rounded-lg border p-2"
                    value={String(draft.returnDate ?? b.returnDate)}
                    onChange={(e) => updateField("returnDate", e.target.value)}
                  />
                  <select
                    className="rounded-lg border p-2"
                    value={String(draft.status ?? b.status)}
                    onChange={(e) => updateField("status", e.target.value)}
                  >
                    <option value="confirmed">confirmed</option>
                    <option value="active">active</option>
                    <option value="completed">completed</option>
                    <option value="cancelled">cancelled</option>
                    <option value="pending">pending</option>
                  </select>
                </div>
              ) : (
                <>
                  <p className="mt-2 text-sm text-slate-400">
                    {b.pickupLocation} → {b.returnLocation}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    {b.pickupDate} — {b.returnDate} • {b.totalDays}d • KSh {b.totalPrice?.toLocaleString()}
                  </p>
                </>
              )}
            </div>

            <div className="mt-3 flex items-center gap-2 md:mt-0">
              {editingId === b.id ? (
                <>
                  <button
                    onClick={() => saveEdit(b.id)}
                    className="flex items-center gap-2 rounded-md bg-emerald-600 px-3 py-1 text-white"
                  >
                    <Save className="w-4 h-4" /> Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="flex items-center gap-2 rounded-md bg-gray-200 px-3 py-1 text-sm"
                  >
                    <XCircle className="w-4 h-4 text-red-500" /> Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => startEdit(b)}
                  className="flex items-center gap-2 rounded-md bg-indigo-600 px-3 py-1 text-white"
                >
                  <Edit className="w-4 h-4" /> Edit
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
      {bookings.length === 0 && <p className="text-sm text-slate-500">No bookings found.</p>}
    </div>
  );
}