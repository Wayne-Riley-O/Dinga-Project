import { auth, currentUser, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { CalendarDays, Car, Clock3, DollarSign, TrendingUp, Users } from "lucide-react";
import { vehicles } from "@/data/vehicles";
import type { Booking } from "@/types";

const adminEmails = (process.env.ADMIN_EMAILS || process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

const sampleBookings: Array<Omit<Booking, "id" | "vehicleName" | "vehicleThumbnail"> & { id: string }> = [
  {
    id: "BK-1042",
    vehicleId: "v003",
    userId: "usr-001",
    pickupLocation: "Nairobi CBD",
    returnLocation: "Karen, Nairobi",
    pickupDate: "2026-07-22",
    returnDate: "2026-07-25",
    totalDays: 3,
    pricePerDay: 9000,
    totalPrice: 27000,
    status: "active",
    createdAt: "2026-07-18",
  },
  {
    id: "BK-1038",
    vehicleId: "v014",
    userId: "usr-002",
    pickupLocation: "Westlands",
    returnLocation: "Mombasa",
    pickupDate: "2026-07-10",
    returnDate: "2026-07-14",
    totalDays: 4,
    pricePerDay: 6000,
    totalPrice: 24000,
    status: "completed",
    createdAt: "2026-07-02",
  },
  {
    id: "BK-1034",
    vehicleId: "v008",
    userId: "usr-003",
    pickupLocation: "Nakuru",
    returnLocation: "Nairobi CBD",
    pickupDate: "2026-07-28",
    returnDate: "2026-07-31",
    totalDays: 3,
    pricePerDay: 12000,
    totalPrice: 36000,
    status: "confirmed",
    createdAt: "2026-07-20",
  },
  {
    id: "BK-1027",
    vehicleId: "v019",
    userId: "usr-004",
    pickupLocation: "Kisumu",
    returnLocation: "Kisumu",
    pickupDate: "2026-06-12",
    returnDate: "2026-06-16",
    totalDays: 4,
    pricePerDay: 4000,
    totalPrice: 16000,
    status: "cancelled",
    createdAt: "2026-06-10",
  },
];

export default async function AdminDashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/admin/login");
  }

  const user = await currentUser();
  const primaryEmail = user?.emailAddresses.find((address) => address.id === user.primaryEmailAddressId)?.emailAddress ?? user?.emailAddresses[0]?.emailAddress ?? "";

  // Role-based check: prefer Clerk publicMetadata.roles. Fallback to ADMIN_EMAILS env var.
  const publicMetadata: any = (user as any)?.publicMetadata ?? {};
  const userRoles = publicMetadata?.roles ?? publicMetadata?.role ?? [];
  let isAdmin = false;

  if (Array.isArray(userRoles)) {
    isAdmin = userRoles.includes("admin");
  } else if (typeof userRoles === "string") {
    isAdmin = userRoles === "admin";
  }

  // fallback to email allowlist
  if (!isAdmin && primaryEmail) {
    isAdmin = adminEmails.includes(primaryEmail.toLowerCase());
  }

  // If there are no admins yet, automatically promote the first user who reaches this page.
  // This lets the first registered account become the admin without manual Clerk updates.
  if (!isAdmin) {
    try {
      const client = await clerkClient();
      const users = await client.users.getUserList({ limit: 100 });
      const userArray: any[] = Array.isArray(users) ? users : users?.data ?? [];
      const anyAdmin = userArray.some((u: any) => {
        const pm = u.publicMetadata ?? {};
        const roles = pm?.roles ?? pm?.role ?? [];
        if (Array.isArray(roles)) return roles.includes("admin");
        if (typeof roles === "string") return roles === "admin";
        return false;
      });

      if (!anyAdmin && user && userId) {
        // assign admin role to current user
        const updated = await client.users.updateUser(userId, {
          publicMetadata: { ...(user as any)?.publicMetadata ?? {}, roles: ["admin"] },
        });

        const updatedRoles = (updated?.publicMetadata?.roles ?? updated?.publicMetadata?.role) ?? [];
        if (Array.isArray(updatedRoles) ? updatedRoles.includes("admin") : updatedRoles === "admin") {
          isAdmin = true;
        }
      }
    } catch (err) {
      // ignore errors and fall back to existing checks
      console.error("Error checking/assigning admin role:", err);
    }
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-16 text-slate-950">
        <div className="mx-auto max-w-3xl rounded-[20px] border border-slate-200 bg-white p-8 text-center shadow-md">
          <h1 className="text-2xl font-extrabold">Access denied</h1>
          <p className="mt-3 text-sm text-slate-600">Your account does not have administrator access.</p>
          <div className="mt-6 flex items-center justify-center gap-4">
            <Link href="/" className="rounded-md border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">Back to site</Link>
            <Link href="/admin/login" className="rounded-md bg-primary-blue px-4 py-2 text-sm text-white hover:bg-primary-blue/90">Sign in with admin</Link>
          </div>
        </div>
      </div>
    );
  }

  const enrichedBookings: Booking[] = sampleBookings.map((booking) => {
    const vehicle = vehicles.find((item) => item.id === booking.vehicleId) ?? vehicles[0];

    return {
      ...booking,
      vehicleName: `${vehicle.brand} ${vehicle.model}`,
      vehicleThumbnail: vehicle.thumbnail,
    };
  });

  const activeBookings = enrichedBookings.filter((booking) => booking.status === "active" || booking.status === "confirmed");
  const completedBookings = enrichedBookings.filter((booking) => booking.status === "completed" || booking.status === "cancelled");
  const totalRevenue = enrichedBookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
  const availableVehicles = vehicles.filter((vehicle) => vehicle.isAvailable).length;
  const fleetSize = vehicles.length;

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10 text-slate-950 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/40 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Operations Dashboard</p>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-950">Welcome back, {user?.firstName || "Admin"}</h1>
            <p className="mt-2 text-sm text-slate-600">Monitor real-time booking activity, fleet health, and recent updates.</p>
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

            <div className="space-y-4">
              {enrichedBookings.map((booking) => (
                <div key={booking.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-cyan-300">{booking.id}</p>
                      <h3 className="mt-1 text-lg font-semibold text-white">{booking.vehicleName}</h3>
                      <p className="mt-1 text-sm text-slate-400">
                        {booking.pickupLocation} → {booking.returnLocation}
                      </p>
                    </div>
                    <div className="text-left md:text-right">
                      <p className="text-sm font-semibold text-white">{booking.pickupDate} to {booking.returnDate}</p>
                      <p className="text-sm text-slate-400">{booking.totalDays} days • KSh {booking.totalPrice.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{booking.status}</span>
                    <span className="text-slate-500">Created {booking.createdAt}</span>
                  </div>
                </div>
              ))}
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
                  <p className="mt-1 text-2xl font-extrabold text-white">{availableVehicles}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-400">Vehicles under maintenance</p>
                  <p className="mt-1 text-2xl font-extrabold text-white">{fleetSize - availableVehicles}</p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/40">
              <h2 className="text-lg font-extrabold">Quick summary</h2>
              <p className="mt-2 text-sm text-slate-400">A compact overview of the most recent admin priorities.</p>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                <li className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-700">Review 3 upcoming pickups before noon.</li>
                <li className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-700">Confirm the Fortuner availability for the weekend.</li>
                <li className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-slate-700">Share the latest fleet update with the support desk.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
