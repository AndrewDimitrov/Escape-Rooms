import Link from "next/link";

export default function AuthError({ searchParams }) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8 bg-gray-900 p-8 rounded-lg border border-gray-800">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">
            Authentication Error
          </h2>
          <p className="mt-2 text-gray-400">
            {searchParams?.error || "There was a problem with authentication"}
          </p>
        </div>

        <div className="space-y-4">
          <Link
            href="/signup"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-500 hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
          >
            Try Again
          </Link>

          <Link
            href="/"
            className="w-full flex justify-center py-2 px-4 border border-gray-700 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-transparent hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
          >
            Return Home
          </Link>
        </div>

        <div className="mt-4 text-center text-sm text-gray-500">
          If you continue to experience issues, please contact support.
        </div>
      </div>
    </div>
  );
}
