import Link from "next/link";
import { TrendingUp } from "lucide-react";
import CustomerDashboardStats from "@/components/dashboard/CustomerDashboardStats";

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
  const width = 640;
  const height = 220;
  const padding = 24;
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
    <div className="min-h-screen bg-gray-50 pt-6 pb-12">
      <div className="mx-auto max-w-[1220px] px-4 sm:px-10">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-black-100">Welcome back, Wayne 👋</h1>
          <p className="mt-1 text-grey">What would you like to do today?</p>
        </div>

        <CustomerDashboardStats />

        <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm mb-8">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-black-100">Your Booking History</h2>
              <p className="text-sm text-grey mt-1">Monthly bookings and spending trends</p>
            </div>
            <TrendingUp className="h-5 w-5 text-primary-blue" />
          </div>

          <BookingTrendChart />
        </div>

      </div>
    </div>
  );
}