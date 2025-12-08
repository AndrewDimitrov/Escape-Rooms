import { Mail } from "lucide-react";
import Link from "next/link";

export default function VerifyRequest() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--primary-bg)] p-6">
      <div className="w-full max-w-md">
        <div className="bg-[var(--component-bg)] border border-[var(--primary-border-color)] rounded-2xl shadow-2xl p-8 space-y-6 text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-[var(--contrast-color)]">
            Check your email
          </h2>
          <p className="text-[var(--secondary-text)] mb-2">
            A sign-in link has been sent to your email address.
          </p>

          <Link href={process.env.NEXT_PUBLIC_DOMAIN} className="underline">
            GoEscapify.com
          </Link>
        </div>
      </div>
    </div>
  );
}
