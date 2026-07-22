import { redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { Car, Calendar, User, Bell } from "lucide-react";
import { vehicles } from "@/data/vehicles";

function Donut({ available, total }: { available: number; total: number }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const pct = total === 0 ? 0 : Math.round((available / total) * 100);
  const dash = (pct / 100) * circumference;

  return (
    <svg width="100" height="100" viewBox="0 0 100 100">
      <g transform="translate(50 50)">
        <circle r={radius} fill="transparent" stroke="#e6e9ee" strokeWidth="14" />
        <circle
          r={radius}
          fill="transparent"
          stroke="#06b6d4"
          strokeWidth="14"
          strokeDasharray={`${dash} ${circumference - dash}`}
          strokeLinecap="round"
          transform="rotate(-90)"
        />
        <text x="0" y="6" textAnchor="middle" fontSize="14" fontWeight={700} fill="#0f172a">{pct}%</text>
      </g>
    </svg>
  );
}

function Sparkline({ points }: { points: number[] }) {
  const w = 200;
  const h = 48;
  const max = Math.max(...points, 1);
  const step = w / Math.max(points.length - 1, 1);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * step} ${h - (p / max) * h}`).join(' ');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <path d={path} fill="none" stroke="#06b6d4" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");
  const user = await currentUser();

  const cards = [
    { icon: Calendar, label: "My Bookings", desc: "View upcoming, active & past rentals", href: "/dashboard/bookings", color: "bg-primary-blue" },
    { icon: User, label: "Profile", desc: "Manage your account & preferences", href: "/dashboard/profile", color: "bg-secondary-orange" },
    { icon: Car, label: "Browse Fleet", desc: "Discover and book new vehicles", href: "/cars", color: "bg-green-500" },
    { icon: Bell, label: "Notifications", desc: "Booking updates & special offers", href: "#", color: "bg-purple-500" },
  ];

  // prepare monthly vehicle additions for the sparkline (last 6 months)
  const now = new Date();
  const months: string[] = [];
  const counts: number[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleString(undefined, { month: 'short' }));
    const count = vehicles.filter(v => {
      const created = new Date(v.createdAt);
      return created.getFullYear() === d.getFullYear() && created.getMonth() === d.getMonth();
    }).length;
    counts.push(count);
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-16">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-black-100">
            Welcome back, {user?.firstName || "Driver"} 👋
          </h1>
          <p className="text-grey mt-1">What would you like to do today?</p>
        </div>

        {/* Top cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((c) => (
            <Link key={c.label} href={c.href}>
              <div className="group bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full">
                <div className={`${c.color} w-12 h-12 rounded-2xl flex items-center justify-center mb-4`}>
                  <c.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-extrabold text-black-100 text-lg mb-1">{c.label}</h3>
                <p className="text-grey text-sm">{c.desc}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Fleet stats and trends */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="col-span-2 rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-extrabold mb-3">Site progress & fleet growth</h2>
            <p className="text-sm text-gray-500 mb-4">Recent additions and availability trends</p>

            <div className="flex items-center gap-6">
              <div>
                <Sparkline points={counts} />
                <div className="mt-2 flex gap-2 text-xs text-gray-500">
                  {months.map((m) => (
                    <div key={m}>{m}</div>
                  ))}
                </div>
              </div>

              <div className="ml-auto flex items-center gap-6">
                <div className="flex items-center gap-4">
                  <Donut available={vehicles.filter((v) => v.isAvailable).length} total={vehicles.length} />
                  <div>
                    <div className="text-sm font-semibold">Fleet availability</div>
                    <div className="text-xs text-gray-500">{vehicles.filter((v) => v.isAvailable).length} available • {vehicles.filter((v) => !v.isAvailable).length} unavailable</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* New arrivals / Unavailable list */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-100">
            <h2 className="text-lg font-extrabold mb-3">New arrivals & unavailable</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold">New arrivals</h3>
                <div className="mt-2 grid gap-3">
                  {vehicles
                    .slice()
                    .sort((a, b) => (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
                    .filter(v => v.isAvailable)
                    .slice(0, 4)
                    .map(v => (
                      <div key={v.id} className="flex items-center gap-3">
                        <img src={v.thumbnail} alt={v.model} className="h-12 w-16 rounded-md object-cover" />
                        <div>
                          <div className="font-semibold text-sm">{v.brand} {v.model}</div>
                          <div className="text-xs text-gray-500">Added {v.createdAt}</div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold">Currently unavailable</h3>
                <div className="mt-2 grid gap-2">
                  {vehicles.filter(v => !v.isAvailable).slice(0, 6).map(v => (
                    <div key={v.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <img src={v.thumbnail} alt={v.model} className="h-8 w-12 rounded-md object-cover" />
                        <div>
                          <div className="font-medium">{v.brand} {v.model}</div>
                          <div className="text-xs text-gray-500">{v.location}</div>
                        </div>
                      </div>
                      <div className="text-xs text-red-500">Unavailable</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
