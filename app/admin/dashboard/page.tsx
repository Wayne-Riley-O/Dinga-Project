import { auth, currentUser, clerkClient } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import AdminDashboardContent from "@/components/admin/AdminDashboardContent";

const adminEmails = (process.env.ADMIN_EMAILS || process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export default async function AdminDashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/admin/login");
  }

  const user = await currentUser();
  const primaryEmail = user?.emailAddresses.find((address) => address.id === user.primaryEmailAddressId)?.emailAddress ?? user?.emailAddresses[0]?.emailAddress ?? "";

  const publicMetadata: any = (user as any)?.publicMetadata ?? {};
  const userRoles = publicMetadata?.roles ?? publicMetadata?.role ?? [];
  let isAdmin = false;

  if (Array.isArray(userRoles)) {
    isAdmin = userRoles.includes("admin");
  } else if (typeof userRoles === "string") {
    isAdmin = userRoles === "admin";
  }

  if (!isAdmin && primaryEmail) {
    isAdmin = adminEmails.includes(primaryEmail.toLowerCase());
  }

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
        const updated = await client.users.updateUser(userId, {
          publicMetadata: { ...(user as any)?.publicMetadata ?? {}, roles: ["admin"] },
        });

        const updatedRoles = (updated?.publicMetadata?.roles ?? updated?.publicMetadata?.role) ?? [];
        if (Array.isArray(updatedRoles) ? updatedRoles.includes("admin") : updatedRoles === "admin") {
          isAdmin = true;
        }
      }
    } catch (err) {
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

  return (
    <AdminDashboardContent
      primaryEmail={primaryEmail}
      displayName={user?.firstName || "Admin"}
    />
  );
}