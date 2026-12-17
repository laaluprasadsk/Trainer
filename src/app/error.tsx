"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-7xl flex-col justify-center px-4 py-20 sm:px-8">
      <h1 className="text-[clamp(2.5rem,6vw,4.5rem)]">
        We couldn&apos;t load this page.
      </h1>
      <p className="mt-4 max-w-lg text-lg text-steel">
        Check your connection and try again. If it keeps happening, contact
        support.
      </p>
      <div className="mt-8">
        <button onClick={reset} className="button">
          Try again
        </button>
      </div>
    </main>
  );
}
