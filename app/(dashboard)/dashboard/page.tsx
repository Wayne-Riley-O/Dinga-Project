import { redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { Car, Calendar, User, Bell, TrendingUp } from "lucide-react";
import { vehicles } from "@/data/vehicles";

const bookingTrendData = [
  { month: "Jan", bookings: 4, revenue: 180000 },
  { month: "Feb", bookings: 6, revenue: 240000 },
  { month: "Mar", bookings: 5, revenue: 210000 },
  { month: "Apr", bookings: 8, revenue: 330000 },
  { month: "May", bookings: 7, revenue: 310000 },
  { month: "Jun", bookings: 10, revenue: 420000 },
  { month: "Jul", bookings: 9, revenue: 390000 },
];

function BookingTrendChart() {
  const width = 560;
  const height = 220;
  const padding = 28;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const maxValue = Math.max(...bookingTrendData.map((item) => item.bookings), 1);
  const stepX = chartWidth / (bookingTrendData.length - 1);

  const points = bookingTrendData.map((item, index) => {
    const x = padding + index * stepX;
    const y = height - padding - (item.bookings / maxValue) * chartHeight;
    return { ...item, x, y };
  });

  const linePath = points
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[620px]">
        {Array.from({ length: 4 }).map((_, index) => {
          const y = padding + (chartHeight / 3) * index;
          return (
            <line
              key={index}
              x1={padding}
              x2={width - padding}
              y1={y}
              y2={y}
              stroke="#e5e7eb"
              strokeDasharray="4 4"
            />
          );
        })}

        <path d={areaPath} fill="rgba(6, 182, 212, 0.12)" />
        <path d={linePath} fill="none" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />

        {points.map((point) => (
          <g key={point.month}>
            <circle cx={point.x} cy={point.y} r="5.5" fill="#ffffff" stroke="#06b6d4" strokeWidth="3" />
            <text x={point.x} y={height - 6} textAnchor="middle" fontSize="11" fill="#64748b">
              {point.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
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

  const availableCount = vehicles.filter((v) => v.isAvailable).length;
  const unavailableCount = vehicles.filter((v) => !v.isAvailable).length;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-16">
       <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-16">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-black-100">
            Welcome back, {user?.firstName || "Driver"} 👋
          </h1>
          <p className="mt-1 text-grey">What would you like to do today?</p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <Link key={c.label} href={c.href}>
              <div className="group h-full cursor-pointer rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className={`${c.color} mb-4 flex h-12 w-12 items-center justify-center rounded-2xl`}>
                  <c.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="mb-1 text-lg font-extrabold text-black-100">{c.label}</h3>
                <p className="text-sm text-grey">{c.desc}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold">Recent Orders & Booking Trend</h2>
                <p className="text-sm text-gray-500">Dummy monthly activity to make the dashboard feel lively</p>
              </div>
              <div className="rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">
                +14% vs last month
              </div>
            </div>

            <div className="mt-6">
              <BookingTrendChart />
            </div>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary-blue" />
              <h2 className="text-lg font-extrabold">This month snapshot</h2>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="text-sm text-gray-500">Bookings</div>
                <div className="mt-1 text-2xl font-extrabold text-black-100">9</div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="text-sm text-gray-500">Revenue</div>
                <div className="mt-1 text-2xl font-extrabold text-black-100">KSh 390,000</div>
              </div>

              <div className="rounded-2xl bg-slate-50 p-4">
                <div className="text-sm text-gray-500">Fleet status</div>
                <div className="mt-1 text-xl font-extrabold text-black-100">
                  {availableCount} available • {unavailableCount} unavailable
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-lg font-extrabold">New arrivals & unavailable</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold">New arrivals</h3>
              <div className="mt-2 grid gap-3">
                {vehicles
                  .slice()
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .filter((v) => v.isAvailable)
                  .slice(0, 4)
                  .map((v) => (
                    <div key={v.id} className="flex items-center gap-3">
                      <img src={v.thumbnail} alt={v.model} className="h-12 w-16 rounded-md object-cover" />
                      <div>
                        <div className="text-sm font-semibold">
                          {v.brand} {v.model}
                        </div>
                        <div className="text-xs text-gray-500">Added {v.createdAt}</div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold">Currently unavailable</h3>
              <div className="mt-2 grid gap-2">
                {vehicles
                  .filter((v) => !v.isAvailable)
                  .slice(0, 6)
                  .map((v) => (
                    <div key={v.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <img src={v.thumbnail} alt={v.model} className="h-8 w-12 rounded-md object-cover" />
                        <div>
                          <div className="font-medium">
                            {v.brand} {v.model}
                          </div>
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
  );
}