import { auth } from "@/lib/auth";
import Header from "@/components/Landing/Header";
import LandingHero from "@/components/Landing/LandingHero";
import Features from "@/components/Landing/Features";
import Integration from "@/components/Landing/Integration";
import FAQ from "@/components/Landing/FAQ";
import CallBookingForm from "@/components/Landing/BookingForm";
import PricingComponent from "@/components/Landing/Pricing";
import Footer from "@/components/Landing/Footer";

export const metadata = {
  title: "GoEscapify",
  description:
    "Increase your escape room bookings by transforming curiosity into customers. Interactive engagement tools for escape room businesses.",
  keywords:
    "escape room marketing, customer engagement, escape room, marketing, escape room software, escape room tools, Escape room digital marketing",
};

export default async function Home() {
  const session = await auth();
  const isLoggedIn = !!session?.user;
  const status = "authenticated";

  return (
    <main className="bg-[#0A0A0B] min-h-screen relative overflow-hidden scroll-smooth">
      {/* Modern gradient backgrounds */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A0A0B] via-[#16213E] to-[#0A0A0B]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(17,24,39,0.7),rgba(0,0,0,0))]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(22,33,62,0.4),rgba(0,0,0,0))]" />
      </div>

      <div className="relative">
        <Header isLoggedIn={isLoggedIn} isLoading={status === "loading"} />
        <LandingHero />
        <Features />
        <Integration />
        <FAQ />
        <PricingComponent isLoggedIn={isLoggedIn} />
        <CallBookingForm />
        <Footer />
      </div>
    </main>
  );
}
