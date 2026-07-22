import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Calendar, Car, LayoutGrid, UserCircle2 } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid },
  { href: "/dashboard/bookings", label: "Bookings", icon: Calendar },
  { href: "/dashboard/profile", label: "Profile", icon: UserCircle2 },
  { href: "/cars", label: "Browse Cars", icon: Car },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-16">
          <Link href="/dashboard" className="flex items-center gap-2">
            <span className="text-xl font-extrabold text-black-100">Dinga</span>
            <span className="text-xl font-extrabold text-primary-blue">Dashboard</span>
          </Link>

          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 sm:px-16 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-72">
          <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-grey">Dashboard</p>
            <nav className="flex flex-col gap-2">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-grey transition hover:bg-gray-50 hover:text-black-100"
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
