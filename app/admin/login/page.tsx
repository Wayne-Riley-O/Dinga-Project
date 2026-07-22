import { SignIn } from "@clerk/nextjs";
import Link from "next/link";

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-6 py-16 text-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center rounded-[32px] border border-slate-200 bg-white p-8 shadow-xl shadow-slate-200/50 sm:p-12">
        <div className="mb-8 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-600">Admin Portal</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl text-slate-950">Access the bookings and fleet control center</h1>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Sign in with your authorized administrator account to manage reservations, active rentals, and vehicle updates.
          </p>
        </div>

        <div className="w-full rounded-[24px] border border-slate-200 bg-slate-50 p-6 shadow-sm md:w-[560px]">
          <SignIn
            routing="path"
            path="/admin/login"
            signUpUrl="/admin/login"
            forceRedirectUrl="/admin/dashboard"
            appearance={{
              elements: {
                card: "shadow-none border-0 bg-white",
                formButtonPrimary: "bg-primary-blue hover:bg-primary-blue/90 text-white",
                footerActionLink: "text-primary-blue hover:text-primary-blue/80",
              },
            }}
          />
        </div>

        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-slate-600 hover:text-slate-800">Back to site</Link>
        </div>
      </div>
    </div>
  );
}
