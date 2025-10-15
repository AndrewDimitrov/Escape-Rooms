"use client";

import { Check, Zap } from "lucide-react";
import { useSmoothScroll } from "../Landing/components/ScrollContext";

export default function PricingComponent({ isLoggedIn = false }) {
  const scrollTo = useSmoothScroll();

  const pricingPlans = [
    {
      id: 1,
      name: "Starter",
      subtitle: "Perfect for individuals",
      price: 29,
      originalPrice: 59,
      period: "per month",
      features: [
        "5 projects included",
        "Basic analytics dashboard",
        "Email support",
        "Standard integrations",
        "1 team member",
        "Monthly updates",
      ],
    },
    {
      id: 2,
      name: "Professional",
      subtitle: "Perfect for growing teams",
      price: 49,
      originalPrice: 99,
      period: "per month",
      badge: { text: "Most Popular", icon: Zap },
      featured: true,
      features: [
        "Unlimited projects",
        "Advanced analytics",
        "Priority support 24/7",
        "Custom integrations",
        "Team collaboration tools",
        "API access",
        "Regular updates & features",
      ],
    },
  ];

  const handleSmoothScroll = (e, targetId) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      const yOffset = -60; // Adjust based on header height
      const y =
        element.getBoundingClientRect().top + window.pageYOffset + yOffset;

      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div
      id="pricing"
      className="min-h-screen md:py-24 !pb-16 px-4 md:px-8 relative overflow-hidden bg-[var(--primary-bg)] border-b border-[var(--contrast-color)]/15 flex items-center justify-center"
    >
      {/* Diagonal line from top right to bottom left */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute bg-[var(--secondary-text)] opacity-10"
          style={{
            width: "3px",
            height: "141%",
            top: "0",
            right: "20%",
            transform: "rotate(-45deg)",
            transformOrigin: "top right",
          }}
        />
      </div>

      <div className="max-w-7xl w-full relative z-10">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16">
          <div className="inline-block mb-4 px-6 py-2 border-2 border-[var(--contrast-color)] bg-[var(--secondary-bg)] transform -rotate-1">
            <span className="text-sm font-bold tracking-wider text-[var(--contrast-color)] uppercase">
              Pricing Plans
            </span>
          </div>
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-[var(--contrast-color)] mb-4 tracking-tight">
            Choose Your Plan
          </h2>
          <p className="text-lg sm:text-xl text-[var(--secondary-text)] max-w-2xl mx-auto">
            Simple pricing, powerful features. Start free, upgrade anytime.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {pricingPlans.map((plan, index) => (
            <div
              key={plan.id}
              className={`relative ${plan.featured ? "md:scale-105" : ""}`}
            >
              {plan.badge && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20">
                  <div
                    className={`px-5 py-1.5 border-2 border-[var(--contrast-color)] flex items-center gap-2 shadow-md ${
                      plan.featured
                        ? "bg-[var(--contrast-color)] text-[var(--primary-bg)]"
                        : "bg-[var(--secondary-bg)] text-[var(--contrast-color)]"
                    }`}
                  >
                    <plan.badge.icon className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wide">
                      {plan.badge.text}
                    </span>
                  </div>
                </div>
              )}

              {/* Card */}
              <div
                className={`relative bg-[var(--component-bg)] border-4 border-[var(--contrast-color)] shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,0.15)] transition-all duration-300 transform hover:-translate-y-1 ${
                  plan.featured ? "border-[var(--contrast-color)]" : ""
                }`}
              >
                <div className="p-6 sm:p-8">
                  {/* Plan Header */}
                  <div className="text-center mb-6 mt-4">
                    <h3 className="text-2xl sm:text-3xl font-black text-[var(--contrast-color)] mb-2 uppercase tracking-tight">
                      {plan.name}
                    </h3>
                    <p className="text-sm text-[var(--secondary-text)] font-medium">
                      {plan.subtitle}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="text-center mb-8 bg-[var(--secondary-bg)] border-2 border-[var(--contrast-color)] p-6 transform rotate-1">
                    <div className="flex items-baseline justify-center gap-3 mb-2">
                      <span className="text-xl sm:text-2xl text-[var(--secondary-text)] line-through font-bold">
                        ${plan.originalPrice}
                      </span>
                      <span className="text-5xl sm:text-6xl font-black text-[var(--contrast-color)]">
                        ${plan.price}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--secondary-text)] font-semibold uppercase tracking-wide">
                      {plan.period}
                    </p>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 text-[var(--contrast-color)]"
                      >
                        <div className="flex-shrink-0 w-6 h-6 border-2 border-[var(--contrast-color)] bg-[var(--contrast-color)] flex items-center justify-center mt-0.5">
                          <Check className="w-4 h-4 text-[var(--primary-bg)]" />
                        </div>
                        <span className="text-sm sm:text-base font-medium leading-relaxed">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA Button */}
                  <button
                    className={`w-full py-4 px-6 border-4 border-[var(--contrast-color)] font-black text-base sm:text-lg uppercase tracking-wide transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${
                      plan.featured
                        ? "bg-[var(--contrast-color)] text-[var(--primary-bg)] hover:bg-[var(--contrast-color)]"
                        : "bg-[var(--secondary-bg)] text-[var(--contrast-color)] hover:bg-[var(--primary-bg)]"
                    }`}
                  >
                    Get Started Now
                  </button>

                  {/* Guarantee */}
                  <p className="text-center text-[var(--secondary-text)] text-xs sm:text-sm mt-4 font-semibold">
                    14 days free trial
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-12 sm:mt-16">
          <div className="inline-block bg-[var(--secondary-bg)] border-2 border-[var(--contrast-color)] px-6 py-4 transform -rotate-1 shadow-lg">
            <p className="text-sm sm:text-base text-[var(--contrast-color)] font-bold">
              Need a custom plan?&nbsp;
              <a
                className="underline decoration-2 underline-offset-4 hover:text-[var(--secondary-text)] transition-colors cursor-pointer"
                onClick={() => scrollTo("support")}
              >
                Contact us
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
