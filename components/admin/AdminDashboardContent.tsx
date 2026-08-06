"use client";

import { useEffect, useMemo, useState } from "react";
import { UserButton } from "@clerk/nextjs";
import { CalendarDays, Car, Clock3, DollarSign, MessageSquareQuote, TrendingUp, Users } from "lucide-react";
import { format } from "date-fns";
import { vehicles } from "@/data/vehicles";
import { getBookings, getReviews } from "@/lib/booking-store";
import type { Booking, Review } from "@/types";
import BookingManager from "@/app/admin/dashboard/BookingManager";

type AdminDashboardContentProps = {
  primaryEmail: string;
  displayName: string;
};

const normalizeStatus = (status: string) => status?.trim().toLowerCase() ?? "";

const parseBookingDate = (dateString: string) => {
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? null : date;
};

const isCompletedBooking = (booking: Booking, now = new Date()) => {
  const status = normalizeStatus(booking.status);
  if (status === "completed") return true;
  if (status === "cancelled") return false;

  const returnDate = parseBookingDate(booking.returnDate);
  return returnDate ? returnDate < now : false;
};

export default function AdminDashboardContent({ primaryEmail, displayName }: AdminDashboardContentProps) {
  const [bookings, setBookings] = useState<Booking[]>(() => getBookings());
  const [reviews, setReviews] = useState<Review[]>(() => getReviews());

  useEffect(() => {
    const loadData = () => {
      setBookings(getBookings());
      setReviews(getReviews());
    };

    loadData();
    window.addEventListener("dinga-data-changed", loadData);
    window.addEventListener("storage", loadData);

    return () => {
      window.removeEventListener("dinga-data-changed", loadData);
      window.removeEventListener("storage", loadData);
    };
  }, []);

  const enrichedBookings = useMemo(() => {
    return bookings.map((booking) => {
      const vehicle = vehicles.find((item) => item.id === booking.vehicleId) ?? vehicles[0];
      return {
        ...booking,
        vehicleName: booking.vehicleName || `${vehicle.brand} ${vehicle.model}`,
        vehicleThumbnail: booking.vehicleThumbnail || vehicle.thumbnail,
      };
    });
  }, [bookings]);

  const now = new Date();
  const activeBookings = enrichedBookings.filter((booking) => {
    const status = normalizeStatus(booking.status);
    const returnDate = parseBookingDate(booking.returnDate);
    return ["active", "confirmed"].includes(status) && returnDate !== null && returnDate >= now;
  });
  const completedBookings = useMemo(() => {
    return [...enrichedBookings]
      .filter((booking) => isCompletedBooking(booking, now))
      .sort((a, b) => new Date(b.returnDate).getTime() - new Date(a.returnDate).getTime());
  }, [enrichedBookings, now]);
  const totalRevenue = enrichedBookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
  const availableVehicles = vehicles.filter((vehicle) => vehicle.isAvailable).length;
  const fleetSize = vehicles.length;
  const sortedReviews = useMemo(() => {
    return [...reviews].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [reviews]);

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/40 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Operations Dashboard</p>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-950">Welcome back, {displayName}</h1>
            <p className="mt-2 text-sm text-slate-600">Monitor real-time booking activity, customer reviews, and fleet health.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="h-10 w-10 rounded-full bg-sky-100 p-2 text-sky-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">{primaryEmail}</p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
            <UserButton afterSignOutUrl="/admin/login" />
          </div>
        </header>

        <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Active bookings", value: activeBookings.length, icon: CalendarDays, tone: "bg-cyan-500/15 text-cyan-300" },
            { label: "Completed rentals", value: completedBookings.length, icon: Clock3, tone: "bg-emerald-500/15 text-emerald-300" },
            { label: "Revenue tracked", value: `KSh ${totalRevenue.toLocaleString()}`, icon: DollarSign, tone: "bg-amber-500/15 text-amber-300" },
            { label: "Fleet availability", value: `${availableVehicles}/${fleetSize}`, icon: Car, tone: "bg-violet-500/15 text-violet-300" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-[24px] border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50">
              <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${stat.tone}`}>
                <stat.icon className="h-5 w-5" />
              </div>
              <p className="text-sm text-slate-600">{stat.label}</p>
              <p className="mt-2 text-2xl font-extrabold text-slate-950">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/40">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold">Booking overview</h2>
                <p className="text-sm text-slate-400">Current and recent customer reservations</p>
              </div>
              <div className="rounded-full bg-cyan-500/10 px-3 py-1 text-sm font-semibold text-cyan-300">Live</div>
            </div>

            <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-emerald-700">Completed rentals</p>
                  <p className="text-xs text-emerald-600">Historical completions remain visible here</p>
                </div>
                <div className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-emerald-700">{completedBookings.length}</div>
              </div>
              <div className="mt-3 space-y-2">
                {completedBookings.length === 0 ? (
                  <p className="text-sm text-emerald-700">No completed rentals yet.</p>
                ) : (
                  completedBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between rounded-xl border border-emerald-100 bg-white px-3 py-2 text-sm text-slate-600">
                      <span className="font-medium text-slate-800">{booking.vehicleName}</span>
                      <span>{format(new Date(booking.returnDate), "MMM d, yyyy")}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-4">
              <BookingManager initial={enrichedBookings} />
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/40">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-500/15 p-2 text-emerald-300">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold">Fleet updates</h2>
                  <p className="text-sm text-slate-400">Vehicle availability and maintenance signals</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-400">Available cars right now</p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-950">{availableVehicles}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-400">Vehicles under maintenance</p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-950">{fleetSize - availableVehicles}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/40">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-2xl bg-amber-500/15 p-2 text-amber-300">
                  <MessageSquareQuote className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold">Customer reviews</h2>
                  <p className="text-sm text-slate-400">The latest feedback from your renters</p>
                </div>
              </div>

              <div className="space-y-3">
                {sortedReviews.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
                    No customer reviews yet.
                  </div>
                ) : (
                  sortedReviews.map((review) => (
                    <div key={review.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{review.userName}</p>
                          <p className="mt-1 text-sm text-slate-600">{review.comment}</p>
                        </div>
                        <div className="text-right text-xs text-slate-400">
                          <p>{review.rating}/5</p>
                          <p>{format(new Date(review.createdAt), "MMM d")}</p>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
