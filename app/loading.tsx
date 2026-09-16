export default function Loading() {
  return (
    <main className="min-h-screen bg-neutral-950 text-stone-100 flex items-center justify-center px-6">
      <div className="w-full max-w-lg border border-neutral-800 rounded-2xl p-8 bg-neutral-900/80 backdrop-blur-md">
        <div className="h-3 w-36 bg-neutral-800 rounded mb-4 animate-pulse" />
        <div className="h-9 w-full bg-neutral-800 rounded mb-3 animate-pulse" />
        <div className="h-9 w-5/6 bg-neutral-800 rounded mb-8 animate-pulse" />
        <div className="h-10 w-40 bg-amber-400/80 rounded-full animate-pulse" />
      </div>
    </main>
  );
}
