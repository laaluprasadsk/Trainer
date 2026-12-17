"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { Notice, request } from "./ui/marketplace";
import { PasswordInput } from "./PasswordSecurity";

export function DeleteAccount() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const ready = password.length > 0 && confirm === "DELETE";

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setBusy(true);
    setFailure("");
    try {
      await request("/api/account/delete", "POST", { password, confirm });
      await refresh();
      router.push("/");
    } catch (err) {
      setFailure(
        err instanceof Error ? err.message : "Unable to delete your account.",
      );
      setBusy(false);
    }
  }

  return (
    <section className="panel mt-6 border-red-200">
      <div className="flex flex-wrap items-start gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600">
          <Trash2 className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-3xl font-extrabold">Delete account</h2>
          <p className="mt-1 text-sm text-steel">
            Permanently erases your name, contact details, photo, documents and
            health answers, and signs you out everywhere. Past booking and
            payment records are kept without your personal details, as tax law
            requires.
          </p>
        </div>
        {!open && (
          <button
            type="button"
            className="nav-pill border-red-200 text-red-700"
            onClick={() => setOpen(true)}
          >
            Delete my account
          </button>
        )}
      </div>
      {open && (
        <form onSubmit={submit} className="mt-6 space-y-5">
          <p className="flex items-start gap-2 rounded-2xl bg-red-50 p-4 text-sm text-red-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            This can&apos;t be undone. You can&apos;t delete your account while
            you have upcoming sessions or a refund in progress.
          </p>
          <Notice error={failure} />
          <div className="grid gap-5 lg:grid-cols-2">
            <PasswordInput
              name="deletePassword"
              label="Your password"
              value={password}
              onChange={setPassword}
              autoComplete="current-password"
            />
            <label className="field">
              Type DELETE to confirm
              <input
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="off"
                placeholder="DELETE"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              className="button bg-red-600 text-white hover:bg-red-700"
              disabled={busy || !ready}
            >
              {busy ? "Deleting…" : "Permanently delete account"}
            </button>
            <button
              type="button"
              className="nav-pill"
              onClick={() => {
                setOpen(false);
                setPassword("");
                setConfirm("");
                setFailure("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
