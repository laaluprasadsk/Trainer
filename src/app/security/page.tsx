"use client";
import Link from "next/link";
import { Shell } from "@/components/ui/marketplace";
import { PasswordSecurity } from "@/components/PasswordSecurity";
import { DeleteAccount } from "@/components/DeleteAccount";
import { useAuth } from "@/lib/auth-context";

export default function SecurityPage() {
  const { user, isLoading } = useAuth();
  return (
    <Shell
      title="Password & security"
      subtitle="Change your password and keep your account safe."
    >
      {isLoading ? (
        <div className="panel h-72 animate-pulse bg-slate-100" />
      ) : user ? (
        <>
          <PasswordSecurity />
          {user.role !== "ADMIN" && <DeleteAccount />}
        </>
      ) : (
        <div className="panel text-slate-600">
          <Link
            href="/login?next=/security"
            className="font-bold text-slate-900 underline"
          >
            Sign in
          </Link>{" "}
          to manage your password.
        </div>
      )}
    </Shell>
  );
}
