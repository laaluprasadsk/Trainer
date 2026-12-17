export default function Loading() {
  return (
    <main
      className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4"
      role="status"
    >
      <span className="sr-only">Loading Trainrr</span>
      <span aria-hidden className="flex gap-2">
        {["bg-plate-red", "bg-plate-blue", "bg-plate-yellow", "bg-plate-green"].map(
          (c, i) => (
            <span
              key={c}
              className={`h-3 w-3 animate-bounce rounded-full ${c}`}
              style={{ animationDelay: `${i * 120}ms` }}
            />
          ),
        )}
      </span>
    </main>
  );
}
