"use client";

import { Check, Star, Sparkles, Target, Users } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { openContactFormWithTopic } from "./BookingForm";

export default function PricingComponent({ isLoggedIn = false }) {
  const pricingPlans = [
    {
      id: 1,
      name: "Early Access",
      subtitle: "Free for early adopters",
      price: "99",
      period: "month",
      stickerText: "Custom Dashboard",
      stickerIcon: Target,
      features: [
        "Online Escape Room Game",
        "Analytics Dashboard",
        "Control Who Sees Your Game",
        "Unlimited Team Members",
        "Standard Integrations",
        "Email Support",
      ],
    },
    // {
    //   id: 2,
    //   name: "Professional",
    //   subtitle: "Perfect for growing teams",
    //   price: 49,
    //   originalPrice: 99,
    //   period: "per month",
    //   badge: { text: "MOST   POPULAR", icon: Star },
    //   featured: true,
    //   stickerText: "Custom Game",
    //   stickerIcon: Sparkles,
    //   spotsAvailable: "Only 3 spots left!",
    //   features: [
    //     "Unlimited projects",
    //     "Advanced analytics",
    //     "Priority support 24/7",
    //     "Custom integrations",
    //     "Team collaboration tools",
    //     "API access",
    //     "Regular updates & features",
    //   ],
    // },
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
      className="py-12 md:py-16 lg:py-20 px-4 sm:px-6 md:px-8 pb-8 md:!pb-12 lg:!pb-14 relative overflow-hidden bg-[var(--primary-bg)] border-b border-[var(--contrast-color)]/15 flex items-center justify-center"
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

      <div className="max-w-5xl w-full relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-8 sm:mb-10 md:mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <div className="inline-block mb-3 sm:mb-4 px-4 sm:px-5 md:px-6 py-1.5 sm:py-2 border-2 sm:border-3 border-[var(--contrast-color)] bg-[var(--secondary-bg)] transform -rotate-2 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-xs sm:text-sm font-black tracking-wider text-[var(--contrast-color)] uppercase">
              Pricing Plans
            </span>
          </div>
          <h2 className="text-3xl lg:text-4xl xl:text-5xl font-black text-[var(--contrast-color)] mb-3 sm:mb-4 tracking-tight leading-none px-4">
            Choose Your Plan
          </h2>
          <p className="text-sm sm:text-base md:text-lg lg:text-xl text-[var(--components-main-color)] max-w-2xl mx-auto font-bold px-4">
            Simple pricing, powerful features.
          </p>
        </motion.div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 gap-10 lg:gap-12 max-w-lg mx-auto mb-8 sm:mb-10 md:mb-12">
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
            >
              {/* Main Card Wrapper - moves everything together on hover */}
              <motion.div transition={{ duration: 0.3, ease: "easeOut" }}>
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
                <div className="absolute -top-2 sm:-top-3 -right-2 sm:-right-3 z-20 transform rotate-12">
                  <div className="px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 border-2 sm:border-3 border-[var(--contrast-color)] bg-[var(--contrast-color)] shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <div className="flex items-center gap-1 sm:gap-1.5">
                      <plan.stickerIcon className="w-3 sm:w-4 md:w-5 h-3 sm:h-4 md:h-5 text-[var(--primary-bg)]" />
                      <span className="text-[9px] sm:text-[10px] md:text-xs font-black uppercase tracking-tight whitespace-nowrap text-[var(--primary-bg)]">
                        + {plan.stickerText}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card */}
                <motion.div
                  className="relative bg-[var(--component-bg)] border-3 sm:border-4 border-[var(--contrast-color)] overflow-hidden"
                  transition={{ duration: 0.3, ease: "easeOut" }}
                >
                  <div className="p-4 sm:p-5 md:p-6 relative z-10">
                    {/* Plan Header */}
                    <div className="text-center mb-4 sm:mb-5 mt-2 sm:mt-3">
                      <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-[var(--contrast-color)] mb-1.5 sm:mb-2 uppercase tracking-tight">
                        {plan.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--secondary-text)] font-bold">
                        {plan.subtitle}
                      </p>
                    </div>

                    {/* Price */}
                    <div className="text-center mb-5 sm:mb-6 bg-[var(--secondary-bg)] border-2 sm:border-3 border-[var(--contrast-color)] p-2.5 sm:p-3 md:p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.15)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.15)] relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-5 sm:w-6 md:w-8 h-5 sm:h-6 md:h-8 border-l-2 sm:border-l-3 border-b-2 sm:border-b-3 border-[var(--contrast-color)] bg-[var(--contrast-color)]" />

                      <div className="flex items-baseline justify-center gap-1.5 sm:gap-2 mb-1">
                        {plan.originalPrice && (
                          <span className="text-sm sm:text-base md:text-lg lg:text-xl text-[var(--secondary-text)] line-through font-black">
                            ${plan.originalPrice}
                          </span>
                        )}
                        <span className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-[var(--contrast-color)]">
                          ${plan.price}
                        </span>
                        <p className="text-[9px] sm:text-[10px] md:text-[12px] text-[var(--secondary-text)] font-black uppercase tracking-widest">
                          / {plan.period}
                        </p>
                      </div>

                      {plan.spotsAvailable && (
                        <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t-2 border-[var(--contrast-color)]/20">
                          <div className="flex items-center justify-center gap-1 sm:gap-1.5 bg-[var(--contrast-color)] text-[var(--primary-bg)] px-2 sm:px-2.5 py-1 border-2 border-[var(--contrast-color)] mx-auto w-fit">
                            <Users className="w-3 h-3" />
                            <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wide">
                              {plan.spotsAvailable}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Features - Compact with checkmarks */}
                    <div className="mb-5 sm:mb-6 bg-[var(--secondary-bg)] border-2 sm:border-3 border-[var(--contrast-color)] p-3 sm:p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,0.1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
                      <div className="space-y-2 sm:space-y-2.5">
                        {plan.features.map((feature, idx) => (
                          <motion.div
                            key={idx}
                            className="flex items-center gap-2.5 sm:gap-3"
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.05 }}
                          >
                            <div className="flex-shrink-0 w-5 sm:w-6 h-5 sm:h-6 border-2 sm:border-[3px] border-[var(--contrast-color)] bg-[var(--contrast-color)] flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                              <Check className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-[var(--primary-bg)] stroke-[3]" />
                            </div>
                            <span className="text-sm sm:text-base text-[var(--contrast-color)] font-semibold leading-tight">
                              {feature}
                            </span>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* CTA Button */}
                    <motion.button
                      className={`w-full py-2 sm:py-2.5 md:py-3 px-4 sm:px-5 border-3 sm:border-4 border-[var(--contrast-color)] font-black text-xs sm:text-sm md:text-base uppercase tracking-wide transition-all duration-200 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] sm:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden group cursor-pointer ${
                        plan.featured
                          ? "bg-[var(--primary-bg)] text-[var(--contrast-color)]"
                          : "bg-[var(--primary-bg)] text-[var(--contrast-color)]"
                      }`}
                      whileHover={{
                        scaleY: 1.05,
                        boxShadow: "6px 6px 0px 0px rgba(0,0,0,1)",
                      }}
                      whileTap={{ scaleY: 0.95 }}
                      onClick={() => {
                        if (isLoggedIn) {
                          scrollTo("support");
                          openContactFormWithTopic("demo");
                        } else {
                          window.location.href = "/signup";
                        }
                      }}
                    >
                      Get Started Now
                    </motion.button>

                    {/* Guarantee */}
                    <div className="text-center mt-3 sm:mt-4 pt-3 sm:pt-4 border-t-2 border-[var(--contrast-color)]/20">
                      <p className="text-[var(--somponents-main-color)] text-[9px] sm:text-[10px] md:text-xs font-black uppercase tracking-wide flex items-center justify-center gap-1 sm:gap-1.5 mb-1.5">
                        <Check className="w-3 h-3 text-[var(--contrast-color)]" />
                        No Credit Card Required
                      </p>
                      {/* <p className="text-[var(--secondary-text)] text-[8px] sm:text-[9px] md:text-[10px] font-bold uppercase tracking-wide">
                        No credit card required
                      </p> */}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          className="text-center mt-8 sm:mt-10 md:mt-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <motion.div className="inline-block bg-[var(--secondary-bg)] border-2 sm:border-3 border-[var(--contrast-color)] px-3 sm:px-4 md:px-5 py-2 sm:py-2.5 md:py-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] sm:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <p className="text-xs sm:text-sm md:text-base text-[var(--contrast-color)] font-black">
              Have any questions?&nbsp;
              <a
                href="#support"
                className="underline decoration-2 underline-offset-4 hover:text-[var(--components-main-text)] transition-colors cursor-pointer"
                onClick={() => {
                  e.preventDefault();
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
