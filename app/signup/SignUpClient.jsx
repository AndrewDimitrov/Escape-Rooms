"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Mail, Loader2 } from "lucide-react";

function SignUpForm() {
  const [email, setEmail] = useState("");
  const [domainValid, setDomainValid] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const handleEmailSignIn = async () => {
    setIsLoading(true);

    const domain = email.split("@")[1];

    if (!domain || !domain.includes(".")) {
      setDomainValid(false);
      setIsLoading(false);
      return;
    }

    try {
      await signIn("resend", {
        email,
        callbackUrl,
      });
    } catch (error) {
      console.error("Failed to send magic link", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--primary-bg)] p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/20 via-transparent to-purple-50/20 dark:from-blue-950/20 dark:via-transparent dark:to-purple-950/20"></div>
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="relative w-full max-w-md">
        {/* Main card */}
        <div className="bg-[var(--component-bg)] backdrop-blur-xl border border-[var(--primary-border-color)] rounded-2xl shadow-2xl p-8 space-y-8">
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-[var(--contrast-color)] mb-2">
              Hello there!
            </h2>
            <p className="text-[var(--secondary-text)] text-sm">
              Sign in to access your account
            </p>
          </div>

          <div className="space-y-6">
            {/* Google Sign In */}
            <button
              onClick={() => signIn("google", { callbackUrl })}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[var(--secondary-bg)] hover:bg-[var(--modal-option-hover)] border border-[var(--primary-border-color)] px-4 py-4 text-[var(--contrast-color)] font-medium transition-all duration-200 hover:scale-[1.02] hover:shadow-md group cursor-pointer"
            >
              <svg
                className="h-5 w-5 transition-transform group-hover:scale-110"
                viewBox="0 0 24 24"
              >
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[var(--primary-border-color)]"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-[var(--component-bg)] px-4 text-[var(--secondary-text)] font-medium">
                  Or continue with email
                </span>
              </div>
            </div>

            {/* Email Sign In */}
            <div className="space-y-5">
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[var(--secondary-text)] w-5 h-5 group-focus-within:text-blue-500 transition-all duration-200 z-10" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full pl-12 pr-4 py-4 bg-[var(--secondary-bg)] border border-[var(--primary-border-color)] rounded-xl text-[var(--contrast-color)] placeholder-[var(--secondary-text)] focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition-all duration-200 backdrop-blur-sm hover:border-blue-400/50"
                />
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-blue-500/0 group-focus-within:from-blue-500/10 group-focus-within:via-purple-500/5 group-focus-within:to-blue-500/10 transition-all duration-300 pointer-events-none"></div>
              </div>

              <button
                onClick={handleEmailSignIn}
                disabled={isLoading || !email}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl hover:scale-[1.02] transform active:scale-[0.98] group cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Sending Link...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span>Send Link</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Security notice */}
        <div className="mt-6 text-center">
          <p className="text-xs text-[var(--secondary-text)] flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                clipRule="evenodd"
              />
            </svg>
            We use industry-standard security practices to protect your
            information.
          </p>
        </div>

        <div className="mt-1 text-center">
          <p className="text-xs text-[var(--secondary-text)]">
            By signing up, you agree to our&nbsp;
            <a href="/tos" className="text-blue-500 hover:underline">
              Terms of Service
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}

export default function SignUp() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[var(--primary-bg)]">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      }
    >
      <SignUpForm />
    </Suspense>
  );
}
