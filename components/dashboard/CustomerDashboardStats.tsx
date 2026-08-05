"use client";

import { useEffect, useMemo, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { CalendarDays, Car, Clock3 } from "lucide-react";
import { vehicles } from "@/data/vehicles";
import { getUserBookings } from "@/lib/booking-store";
import type { Booking } from "@/types";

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

export default function CustomerDashboardStats() {
  const { user, isLoaded } = useUser();
  const [bookings, setBookings] = useState<Booking[]>([]);

  useEffect(() => {
    if (user) {
      setBookings(getUserBookings(user.id));
    }
  }, [user]);

  const now = new Date();
  const activeBookings = bookings.filter((booking) => {
    const status = normalizeStatus(booking.status);
    const returnDate = parseBookingDate(booking.returnDate);
    return ["active", "confirmed"].includes(status) && returnDate !== null && returnDate >= now;
  });
  const completedBookings = bookings.filter((booking) => isCompletedBooking(booking, now));

  const newFleetCount = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 90);
    return vehicles.filter((vehicle) => new Date(vehicle.createdAt) >= cutoff).length;
  }, []);

  const stats = [
    {
      label: "My active bookings",
      value: activeBookings.length,
      icon: CalendarDays,
      tone: "bg-cyan-500/15 text-cyan-300",
    },
    {
      label: "Completed bookings",
      value: completedBookings.length,
      icon: Clock3,
      tone: "bg-emerald-500/15 text-emerald-300",
    },
    {
      label: "New fleet added",
      value: newFleetCount,
      icon: Car,
      tone: "bg-violet-500/15 text-violet-300",
    },
  ];

  return (
    <section className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="rounded-[24px] border border-gray-200 bg-white p-5 shadow-sm shadow-slate-200/50">
            <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${stat.tone}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-sm text-grey">{stat.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-black-100">{isLoaded || stat.label === "New fleet added" ? stat.value : "-"}</p>
          </div>
        );
      })}
    </section>
  );
}
