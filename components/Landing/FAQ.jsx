"use client";

import { useState } from "react";
import FAQItem from "./components/FAQItem";
import faqData from "./components/faqData";
import { motion } from "framer-motion";
import { useSmoothScroll } from "../Landing/components/ScrollContext";

export default function FAQ() {
  const [activeFaq, setActiveFaq] = useState(1);
  const scrollTo = useSmoothScroll();

  const handleFaqToggle = (id) => {
    setActiveFaq(activeFaq === id ? 0 : id);
  };

  return (
    <div
      id="faq"
      className="bg-[var(--primary-bg)] py-32 max-sm:!py-24 !pb-16 px-12 border-b border-[var(--contrast-color)]/15 transition-opacity duration-300"
    >
      <div className="max-w-6xl mx-auto">
        {/* Decorative dots pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div
            className="w-full h-full"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--contrast-color) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }}
          />
        </div>

        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Left Column - Header */}
          <motion.div
            className="lg:sticky lg:top-8"
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="space-y-6">
              {/* Retro badge */}
              <div className="inline-block">
                <span className="inline-block px-4 py-2 text-xs md:text-sm min-[1700px]:!text-base font-bold tracking-widest uppercase bg-[var(--contrast-color)] text-[var(--primary-bg)] transform -skew-x-6 shadow-[4px_4px_0px_0px_var(--secondary-bg)]">
                  Our FAQs
                </span>
              </div>

              {/* Title with retro effect */}
              <div>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-[var(--contrast-color)] leading-tight">
                  Frequently
                  <br />
                  <span className="relative inline-block">
                    Asked
                    <div className="absolute -bottom-2 left-0 w-full h-4 bg-[var(--contrast-color)] opacity-20 -z-10" />
                  </span>
                  <br />
                  Questions
                </h2>

                {/* Decorative retro lines */}
                <div className="mt-6 space-y-2">
                  <div className="w-24 h-1 bg-[var(--contrast-color)]" />
                  <div className="w-16 h-1 bg-[var(--contrast-color)]" />
                  <div className="w-12 h-1 bg-[var(--contrast-color)]" />
                </div>
              </div>

              {/* CTA Link */}
              <a
                href="#support"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("support");
                }}
                className="inline-flex items-center gap-3 mt-8 px-6 py-3 text-base md:text-lg min-[1700px]:!text-xl font-bold text-[var(--contrast-color)] border-2 border-[var(--contrast-color)] hover:bg-[var(--contrast-color)] hover:text-[var(--primary-bg)] transition-all duration-300 transform hover:translate-x-2 hover:shadow-[6px_6px_0px_0px_var(--secondary-bg)] shadow-[4px_4px_0px_0px_var(--secondary-bg)] group cursor-pointer"
              >
                <span>Other Questions?</span>
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 14 14"
                  xmlns="http://www.w3.org/2000/svg"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  <path
                    d="M10.4767 6.16701L6.00668 1.69701L7.18501 0.518677L13.6667 7.00034L7.18501 13.482L6.00668 12.3037L10.4767 7.83368H0.333344V6.16701H10.4767Z"
                    fill="currentColor"
                  />
                </svg>
              </a>
            </div>
          </motion.div>

          {/* Right Column - FAQ Items */}
          <motion.div
            className="relative self-center"
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            {/* Retro frame effect */}
            <div className="absolute -inset-4 border-4 border-[var(--contrast-color)] opacity-10 pointer-events-none hidden md:block" />
            <div className="relative bg-[var(--component-bg)] border-4 border-[var(--contrast-color)] shadow-[8px_8px_0px_0px_var(--secondary-bg)]">
              {/* Decorative corner pieces */}
              <div className="absolute -top-2 -left-2 w-4 h-4 bg-[var(--contrast-color)]" />
              <div className="absolute -top-2 -right-2 w-4 h-4 bg-[var(--contrast-color)]" />
              <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-[var(--contrast-color)]" />
              <div className="absolute -bottom-2 -right-2 w-4 h-4 bg-[var(--contrast-color)]" />

              {faqData.map((faq) => (
                <FAQItem
                  key={faq.id}
                  faq={faq}
                  isActive={activeFaq === faq.id}
                  onToggle={handleFaqToggle}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
