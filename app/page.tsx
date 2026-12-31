import { Dashboard } from "@/components/dashboard";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          Client inquiries
        </h1>
        <p className="mt-1.5 max-w-prose text-sm text-ink-muted sm:text-base">
          Track incoming requests and follow them through to conversion. All data shown is fictional.
        </p>
      </header>
      <Dashboard />
    </main>
  );
}
