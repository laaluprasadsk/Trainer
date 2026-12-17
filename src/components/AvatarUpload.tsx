"use client";
import { useAuth } from "@/lib/auth-context";
import { useRef, useState } from "react";
import Link from "next/link";
import { Camera, Loader2 } from "lucide-react";
import { Avatar, Notice } from "./ui/marketplace";
export function AvatarUpload() {
  const { user, refresh } = useAuth();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  async function upload(file: File) {
    if (file.size > 2 * 1024 * 1024) {
      setError("That photo is over 2 MB. Pick a smaller one.");
      return;
    }
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("purpose", "avatar");
      const r = await fetch("/api/uploads", { method: "POST", body: form });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setUrl(d.url);
      setError("");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to upload.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel mb-6">
      <div className="flex flex-wrap items-center gap-5">
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={busy}
          aria-label="Change profile photo"
          className="group relative rounded-full"
        >
          <Avatar
            name={user?.name || ""}
            src={url || user?.avatarUrl}
            size={88}
            alt="Your profile photo"
          />
          <span className="absolute inset-0 grid place-items-center rounded-full bg-black/50 text-white opacity-0 transition group-hover:opacity-100">
            {busy ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Camera className="h-6 w-6" />
            )}
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-extrabold">{user?.name || "Profile photo"}</h2>
          <p className="text-sm text-steel">
            Public photo · PNG or JPEG, up to 2 MB ·{" "}
            <Link className="underline" href="/privacy">
              How we use it
            </Link>
          </p>
          <button
            type="button"
            className="nav-pill mt-3 inline-flex items-center gap-2"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <Camera className="h-4 w-4" />
            {busy ? "Uploading…" : "Change photo"}
          </button>
        </div>
        <input
          ref={input}
          type="file"
          hidden
          aria-label="Upload a photo"
          accept="image/png,image/jpeg"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void upload(file);
          }}
        />
      </div>
      {error && (
        <div className="mt-4">
          <Notice error={error} />
        </div>
      )}
    </section>
  );
}
