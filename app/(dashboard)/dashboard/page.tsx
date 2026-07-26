import Link from "next/link";
import { TrendingUp } from "lucide-react";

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
  const width = 700;
  const height = 260;
  const padding = 28;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;
  const maxValue = Math.max(...bookingTrendData.map((i) => i.bookings), 1);
  const stepX = chartWidth / (bookingTrendData.length - 1);

  const points = bookingTrendData.map((item, i) => {
    const x = padding + i * stepX;
    const y = height - padding - (item.bookings / maxValue) * chartHeight;
    return { ...item, x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[900px]">
        {Array.from({ length: 4 }).map((_, i) => {
          const y = padding + (chartHeight / 3) * i;
          return <line key={i} x1={padding} x2={width - padding} y1={y} y2={y} stroke="#e5e7eb" strokeDasharray="4 4" />;
        })}

        <path d={areaPath} fill="rgba(37, 99, 235, 0.08)" />
        <path d={linePath} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />

        {points.map((p) => (
          <g key={p.month}>
            <circle cx={p.x} cy={p.y} r="5.5" fill="#fff" stroke="#2563eb" strokeWidth="3" />
            <text x={p.x} y={height - 8} textAnchor="middle" fontSize="11" fill="#64748b">
              {p.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-8 pb-16">
      <div className="mx-auto max-w-[1440px] px-6 sm:px-16">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-black-100">Welcome back, Wayne 👋</h1>
          <p className="mt-1 text-grey">What would you like to do today?</p>
        </div>

        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm mb-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-black-100">Your Booking History</h2>
              <p className="text-sm text-grey mt-1">Monthly bookings and spending trends</p>
            </div>
            <TrendingUp className="h-6 w-6 text-primary-blue" />
          </div>

          <BookingTrendChart />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/dashboard/bookings" className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="mb-3 text-4xl">📅</div>
            <h3 className="font-extrabold text-black-100">My Bookings</h3>
            <p className="mt-1 text-sm text-grey">View upcoming, active & past rentals</p>
          </Link>

          <Link href="/dashboard/profile" className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="mb-3 text-4xl">👤</div>
            <h3 className="font-extrabold text-black-100">Profile</h3>
            <p className="mt-1 text-sm text-grey">Manage your account & preferences</p>
          </Link>

          <Link href="/cars" className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="mb-3 text-4xl">🚗</div>
            <h3 className="font-extrabold text-black-100">Browse Fleet</h3>
            <p className="mt-1 text-sm text-grey">Discover and book new vehicles</p>
          </Link>

          <Link href="#" className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="mb-3 text-4xl">🔔</div>
            <h3 className="font-extrabold text-black-100">Notifications</h3>
            <p className="mt-1 text-sm text-grey">Booking updates & special offers</p>
          </Link>
        </div>
      </div>
    </div>
  );
}