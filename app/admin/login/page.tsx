import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function AdminLoginPage() {
  const { userId } = await auth();

  if (userId) {
    redirect("/admin/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-16 text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center rounded-[32px] border border-slate-800 bg-slate-900/90 p-8 shadow-2xl shadow-slate-950/60 sm:p-12">
        <div className="mb-8 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-400">Admin Portal</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Access the bookings and fleet control center</h1>
          <p className="mt-3 text-sm text-slate-400 sm:text-base">
            Sign in with your authorized administrator account to manage reservations, active rentals, and vehicle updates.
          </p>
        </div>

        <div className="flex justify-center">
          <SignIn
            routing="path"
            path="/admin/login"
            signUpUrl="/admin/login"
            forceRedirectUrl="/admin/dashboard"
            appearance={{
              elements: {
                card: "shadow-none border-0 bg-transparent",
                formButtonPrimary: "bg-cyan-500 hover:bg-cyan-400 text-white",
                footerActionLink: "text-cyan-400 hover:text-cyan-300",
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
