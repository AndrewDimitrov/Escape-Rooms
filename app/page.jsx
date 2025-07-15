import Link from "next/link";
import { auth } from "@/lib/auth";
import Header from "@/components/Header";
import PopupGame from "@/components/PopupGame";
import FeatureCard from "@/components/FeatureCard";
import StatCard from "@/components/StatCard";

export default async function Home() {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const status = "authenticated";

  return (
    <main className="bg-[#0A0A0B] min-h-screen relative overflow-hidden">
      {/* Modern gradient backgrounds */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A0A0B] via-[#16213E] to-[#0A0A0B]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,0.7),rgba(0,0,0,0))]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(22,33,62,0.4),rgba(0,0,0,0))]" />
      </div>

      {/* Content */}
      <div className="relative">
        <Header isLoggedIn={isLoggedIn} isLoading={status === "loading"} />

        {/* Hero Section - Full height */}
        <section className="relative min-h-screen flex items-center">
          <div className="max-w-7xl mx-auto px-4 py-20 flex flex-col justify-center">
            <div className="max-w-2xl">
              <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
                Boost Your Escape Room's
                <span className="text-blue-500"> Conversion Rate</span>
        </h1>
              <p className="text-xl text-gray-400 mb-8">
                Turn leaving visitors into customers with our innovative
                exit-intent game system. Offer engaging mini escape rooms that
                reward potential customers with discount codes.
        </p>
              <div className="flex gap-4">
                <Link
                  href="/signup"
                  className="px-8 py-3 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-all duration-200 hover:scale-105"
                >
                  Start Free Trial
                </Link>
          <Link
                  href="#demo"
                  className="px-8 py-3 bg-white/10 text-white font-medium rounded-lg hover:bg-white/20 transition-all duration-200 hover:scale-105 backdrop-blur-sm"
          >
                  See Demo
          </Link>
        </div>
      </div>
          </div>
        </section>

      {/* Features Section */}
        <section id="features" className="py-16 px-4 bg-[#1A1A1B]">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-white text-center mb-12">
              Why Choose Our Solution?
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <FeatureCard
                title="Exit Intent Detection"
                description="Catch visitors right before they leave your site with perfectly timed mini-games"
                icon={
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
                }
              />
              <FeatureCard
                title="Customizable Games"
                description="Create themed mini escape rooms that match your brand and existing rooms"
                icon={
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"
                    />
                </svg>
                }
              />
              <FeatureCard
                title="Conversion Analytics"
                description="Track game completion rates and discount code usage with detailed analytics"
                icon={
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                </svg>
                }
              />
            </div>
              </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 px-4">
          <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-12">
              Proven Results
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <StatCard number="32%" text="Average Conversion Rate Increase" />
              <StatCard number="5min+" text="Additional Time on Site" />
              <StatCard number="27%" text="Discount Code Usage" />
            </div>
        </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 px-4 bg-[#1A1A1B]">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Transform Your Exit Traffic?
            </h2>
            <p className="text-gray-400 mb-8">
              Start your free trial today and see how our exit-intent games can
              help increase your bookings.
            </p>
            <Link
              href="/signup"
              className="inline-block px-8 py-3 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition-colors"
            >
              Get Started Now
            </Link>
          </div>
        </section>

        {/* Popup Game Component */}
        <PopupGame />
      </div>
    </main>
  );
}
