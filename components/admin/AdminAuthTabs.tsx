"use client";
import { useState } from "react";
import { SignIn, SignUp } from "@clerk/nextjs";

export default function AdminAuthTabs({ redirect = "/admin/dashboard" }: { redirect?: string }) {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");

  return (
    <div>
      <div className="mb-4 flex items-center justify-center gap-2">
        <button
          onClick={() => setMode("sign-in")}
          className={`px-4 py-2 rounded-md font-semibold ${mode === "sign-in" ? "bg-primary-blue text-white" : "bg-slate-50 text-slate-700 border border-slate-200"}`}
        >
          Sign in
        </button>
        <button
          onClick={() => setMode("sign-up")}
          className={`px-4 py-2 rounded-md font-semibold ${mode === "sign-up" ? "bg-primary-blue text-white" : "bg-slate-50 text-slate-700 border border-slate-200"}`}
        >
          Sign up
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm">
        {mode === "sign-in" ? (
          <SignIn
            routing="path"
            path="/admin/login"
            signUpUrl="/admin/login"
            forceRedirectUrl={redirect}
            appearance={{ elements: { card: "shadow-none border-0 bg-white", formButtonPrimary: "bg-primary-blue text-white" } }}
          />
        ) : (
          <SignUp
            routing="path"
            path="/admin/login"
            signInUrl="/admin/login"
            forceRedirectUrl={redirect}
            appearance={{ elements: { card: "shadow-none border-0 bg-white", formButtonPrimary: "bg-primary-blue text-white" } }}
          />
        )}
      </div>
    </div>
  );
}
