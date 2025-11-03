"use client";

import { Check, Star, Sparkles, Target, Users } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { openContactFormWithTopic } from "./BookingForm";


export default function PricingComponent({ isLoggedIn = false }) {
  const [hoveredPlan, setHoveredPlan] = useState(null);

  const pricingPlans = [
    {
      id: 1,
      name: "Starter",
      subtitle: "Perfect for individuals",
      price: 29,
      originalPrice: 59,
      period: "per month",
      stickerText: "Custom Dashboard",
      stickerIcon: Target,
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
      badge: { text: "MOST   POPULAR", icon: Star },
      featured: true,
      stickerText: "Custom Game",
      stickerIcon: Sparkles,
      spotsAvailable: "Only 3 spots left!",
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

  const scrollTo = (targetId) => {
    const element = document.getElementById(targetId);
    if (element) {
      const yOffset = -60;
      const y =
        element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <div
      id="pricing"
      className="min-h-screen py-8 sm:py-16 md:py-24 lg:py-32 px-4 sm:px-8 md:px-12 pb-12 md:!pb-16 lg:!pb-24 relative overflow-hidden bg-[var(--primary-bg)] border-b border-[var(--contrast-color)]/15 flex items-center justify-center"
    >
      {/* Simple Background Element */}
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

      <div className="max-w-6xl w-full relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-12 sm:mb-16 md:mb-20 lg:mb-24"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="inline-block mb-4 sm:mb-6 px-5 sm:px-6 md:px-8 py-2 sm:py-2.5 md:py-3 border-2 sm:border-3 border-[var(--contrast-color)] bg-[var(--secondary-bg)] transform -rotate-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-xs sm:text-sm font-black tracking-wider text-[var(--contrast-color)] uppercase">
              Pricing Plans
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black text-[var(--contrast-color)] mb-4 sm:mb-5 md:mb-6 tracking-tight leading-none px-4">
            Choose Your Plan
          </h2>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-[var(--components-main-color)] max-w-2xl mx-auto font-bold px-4">
            Simple pricing, powerful features.
          </p>
        </motion.div>

        {/* Pricing Cards Grid */}
        <div className="grid sm:grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-18 xl:gap-28 max-w-5xl min-[1700px]:!max-w-6xl mx-auto mb-12 sm:mb-16 md:mb-20 lg:mb-24">
          {pricingPlans.map((plan, index) => (
            <motion.div
              key={plan.id}
              className={`relative ${plan.featured ? "md:scale-105" : ""}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.6,
                ease: "easeOut",
                delay: index * 0.15,
              }}
              onMouseEnter={() => setHoveredPlan(plan.id)}
              onMouseLeave={() => setHoveredPlan(null)}
            >
              {/* Main Card Wrapper - moves everything together on hover */}
              <motion.div
                animate={hoveredPlan === plan.id ? { y: -8 } : { y: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {/* Bookmark Badge for Most Popular */}
                {plan.badge && (
                  <div className="absolute left-3 sm:left-4 -top-1 z-30">
                    <div
                      className="relative p-[2px]"
                      style={{
                        clipPath:
                          "polygon(0 0, 100% 0, 99.5% 92%, 50% 100%, 0 92%)",
                        backgroundColor: "var(--primary-border-color)",
                      }}
                    >
                      <div
                        className="px-2 sm:px-3 pt-2 sm:pt-3 pb-5 sm:pb-6 bg-[var(--contrast-color)] text-[var(--primary-bg)] shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                        style={{
                          clipPath:
                            "polygon(0 0, 100% 0, 100% 92%, 50% 100%, 0 92%)",
                        }}
                      >
                        <div className="flex flex-col items-center gap-0.5 sm:gap-1">
                          <plan.badge.icon className="w-4 sm:w-5 h-4 sm:h-5 mb-1 sm:mb-2" />
                          {plan.badge.text.split("").map((letter, i) => (
                            <span
                              key={i}
                              className="text-[10px] sm:text-xs font-black uppercase leading-none"
                            >
                              {letter}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Sticker Badge */}
                <div className="absolute -top-3 sm:-top-4 -right-3 sm:-right-4 z-20 transform rotate-12">
                  <div className="px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 md:py-3 border-2 sm:border-3 border-[var(--contrast-color)] bg-[var(--contrast-color)] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex items-center gap-1.5 sm:gap-2.5">
                      <plan.stickerIcon className="w-4 sm:w-5 md:w-6 h-4 sm:h-5 md:h-6 text-[var(--primary-bg)]" />
                      <span className="text-[10px] sm:text-xs md:text-sm font-black uppercase tracking-tight whitespace-nowrap text-[var(--primary-bg)]">
                        + {plan.stickerText}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card */}
                <motion.div
                  className="relative bg-[var(--component-bg)] border-3 sm:border-4 border-[var(--contrast-color)] overflow-hidden"
                  animate={
                    hoveredPlan === plan.id
                      ? {
                          boxShadow: "10px 10px 0px 0px rgba(0,0,0,0.2)",
                        }
                      : {
                          boxShadow: "7px 7px 0px 0px rgba(0,0,0,0.1)",
                        }
                  }
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <div className="p-5 sm:p-6 md:p-8 lg:p-9 relative z-10">
                    {/* Plan Header */}
                    <div className="text-center mb-5 sm:mb-6 md:mb-7 mt-3 sm:mt-4">
                      <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-[var(--contrast-color)] mb-2 sm:mb-3 uppercase tracking-tight">
                        {plan.name}
                      </h3>
                      <p className="text-xs sm:text-sm md:text-base text-[var(--secondary-text)] font-bold">
                        {plan.subtitle}
                      </p>
                    </div>

                    {/* Price */}
                    <div className="text-center mb-6 sm:mb-7 md:mb-8 bg-[var(--secondary-bg)] border-2 sm:border-3 border-[var(--contrast-color)] p-4 sm:p-5 md:p-6 lg:p-7 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,0.15)] relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-8 sm:w-10 md:w-12 h-8 sm:h-10 md:h-12 border-l-2 sm:border-l-3 border-b-2 sm:border-b-3 border-[var(--contrast-color)] bg-[var(--contrast-color)]" />

                      <div className="flex items-baseline justify-center gap-2 sm:gap-3 md:gap-4 mb-2 sm:mb-3">
                        <span className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-[var(--secondary-text)] line-through font-black">
                          ${plan.originalPrice}
                        </span>
                        <span className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-[var(--contrast-color)]">
                          ${plan.price}
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-xs md:text-sm text-[var(--secondary-text)] font-black uppercase tracking-widest">
                        {plan.period}
                      </p>
                      {plan.spotsAvailable && (
                        <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t-2 border-[var(--contrast-color)]/20">
                          <div className="flex items-center justify-center gap-1.5 sm:gap-2 bg-[var(--contrast-color)] text-[var(--primary-bg)] px-2.5 sm:px-3 py-1 sm:py-1.5 border-2 border-[var(--contrast-color)] mx-auto w-fit">
                            <Users className="w-3 sm:w-4 h-3 sm:h-4" />
                            <span className="text-[10px] sm:text-xs font-black uppercase tracking-wide">
                              {plan.spotsAvailable}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Features - Enhanced with better visual hierarchy */}
                    <div className="mb-6 sm:mb-7 md:mb-8">
                      <div className="space-y-2 sm:space-y-2.5 md:space-y-3">
                        {plan.features.map((feature, idx) => (
                          <motion.div
                            key={idx}
                            className="relative"
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.05 }}
                          >
                            <div className="relative flex items-center gap-2.5 sm:gap-3 md:gap-3.5 p-2 sm:p-2.5 md:p-3 border-[4px] border-black bg-white shadow-[5px_5px_0px_0px_rgba(0,0,0,1)] mb-2.5 sm:mb-3 md:mb-3.5">
                              {/* Retro terminal/dot matrix style indicator */}
                              <div className="relative flex-shrink-0">
                                <div className="scale-85 w-8 sm:w-9 md:w-10 h-8 sm:h-9 md:h-10 border-[3px] border-black bg-black flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                                  <div className="relative w-5 h-5">
                                    <div className="absolute top-1 left-0 right-0 h-1 bg-white" />
                                    <div className="absolute bottom-1 left-0 right-0 h-1 bg-white" />
                                    <div className="absolute top-0 bottom-0 left-1 w-1 bg-white" />
                                    <div className="absolute top-0 bottom-0 right-1 w-1 bg-white" />
                                  </div>
                                </div>
                                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-black" />
                              </div>

                              {/* Feature text */}
                              <span className="text-sm sm:text-md md:text-base font-base text-black leading-tight flex-1 uppercase tracking-tight">
                                {feature}
                              </span>

                              {/* Diagonal stripe pattern on right */}
                              <div className="flex-shrink-0 w-6 sm:w-8 md:w-10 h-full absolute right-0 top-0 overflow-hidden opacity-10">
                                <div className="absolute inset-0 flex flex-col gap-1.5 transform rotate-45 translate-x-2">
                                  <div className="w-full h-0.5 bg-black" />
                                  <div className="w-full h-0.5 bg-black" />
                                  <div className="w-full h-0.5 bg-black" />
                                  <div className="w-full h-0.5 bg-black" />
                                  <div className="w-full h-0.5 bg-black" />
                                  <div className="w-full h-0.5 bg-black" />
                                </div>
                              </div>

                              {/* Corner brackets */}
                              <div className="absolute top-0 left-0 w-5 h-5 border-t-[4px] border-l-[4px] border-black" />
                              <div className="absolute bottom-0 right-0 w-5 h-5 border-b-[4px] border-r-[4px] border-black" />

                              {/* Pixel notch */}
                              <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-3 h-1 bg-white" />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* CTA Button */}
                    <motion.button
                      className={`w-full py-3 sm:py-4 md:py-5 px-5 sm:px-6 md:px-8 border-3 sm:border-4 border-[var(--contrast-color)] font-black text-sm sm:text-base md:text-lg lg:text-xl uppercase tracking-wide transition-all duration-200 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden group cursor-pointer ${
                        plan.featured
                          ? "bg-[var(--primary-bg)] text-[var(--contrast-color)]"
                          : "bg-[var(--primary-bg)] text-[var(--contrast-color)]"
                      }`}
                      whileHover={{
                        scale: 1.02,
                        boxShadow: "8px 8px 0px 0px rgba(0,0,0,1)",
                      }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Get Started Now
                    </motion.button>

                    {/* Guarantee */}
                    <div className="text-center mt-4 sm:mt-5 md:mt-6 pt-4 sm:pt-5 md:pt-6 border-t-2 border-[var(--contrast-color)]/20">
                      <p className="text-[var(--somponents-main-color)] text-[10px] sm:text-xs md:text-sm font-black uppercase tracking-wide flex items-center justify-center gap-1.5 sm:gap-2">
                        <Check className="w-3 sm:w-4 h-3 sm:h-4 text-[var(--contrast-color)]" />
                        14 Days Free Trial
                      </p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA - More spacing from cards */}
        <motion.div
          className="text-center mt-12 sm:mt-16 md:mt-20 lg:mt-24"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <motion.div className="inline-block bg-[var(--secondary-bg)] border-2 sm:border-3 border-[var(--contrast-color)] px-4 sm:px-5 md:px-7 py-2 sm:py-3 md:py-4 shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] sm:shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-xs sm:text-sm md:text-base lg:text-lg text-[var(--contrast-color)] font-black">
              Have any questions?&nbsp;
              <a
                className="underline decoration-2 sm:decoration-3 underline-offset-4 hover:text-[var(--components-main-text)] transition-colors cursor-pointer"
                onClick={() => {
                  scrollTo("support");
                  openContactFormWithTopic("pricing");
                }}
              >
                Contact us →
              </a>
            </p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
