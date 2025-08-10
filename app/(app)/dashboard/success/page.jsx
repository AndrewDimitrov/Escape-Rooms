import Link from "next/link";

export default async function SuccessPage() {
  return (
    <main className="min-h-screen flex flex-col justify-center items-center gap-8">
      <h1 className="text-xl font-bold">Thanks for your purchase ❤️</h1>
      <Link href="/onboarding" className="btn btn-primary">
        Onboarding
      </Link>
    </main>
  );
}
