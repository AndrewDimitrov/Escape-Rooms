"use client";

import { motion } from "framer-motion";

const Integration = () => {
  return (
    <section className="py-20 md:py-32 !pb-24 bg-[var(--primary-bg)] overflow-hidden relative">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Integration Display */}
        <div className="relative">
          {/* Section Header - Positioned at top border */}
          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 z-10">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="inline-block bg-[var(--primary-bg)] px-8 py-4 border-4 border-[var(--primary-border-color)] rounded-2xl shadow-[6px_6px_0px_0px_var(--primary-border-color)]">
                <h3 className="text-xs md:text-sm font-bold tracking-[0.3em] mb-2 text-[var(--coupons-text-secondary)] uppercase">
                  Integrations
                </h3>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-[var(--contrast-color)]">
                  Packed with all the key integrations you need.
                </h2>
              </div>
            </motion.div>
          </div>

          {/* Main Content Container */}
          <div
            className="relative bg-[var(--secondary-bg)] border-4 border-[var(--primary-border-color)] rounded-3xl pt-24 pb-12 px-12 md:pt-40 md:pb-8 md:px-20 shadow-[12px_12px_0px_0px_var(--primary-border-color)]"
            style={{
              backgroundImage: "url(/images/shape/shape-dotted-light.svg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            {/* Dark mode background */}
            <div
              className="absolute inset-0 rounded-3xl hidden dark:block pointer-events-none"
              style={{
                backgroundImage: "url(/shape-dotted-dark.svg)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                opacity: 0.4,
              }}
            ></div>

            <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-20 relative z-10">
              {/* Left Side - Hand Drawn Arrow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="flex-1 flex justify-center items-center"
              >
                <div className="relative w-full max-w-md">
                  {/* Hand-drawn curved arrow SVG */}
                  <svg
                    className="w-full h-auto md:rotate-0 rotate-90"
                    viewBox="0 0 400 200"
                    fill="none"
                    style={{
                      filter:
                        "drop-shadow(4px 4px 0px var(--primary-border-color))",
                    }}
                  >
                    {/* Curved arrow body - hand drawn style */}
                    <path
                      d="M 40 100 Q 120 60, 200 80 T 340 100"
                      stroke="var(--contrast-color)"
                      strokeWidth="16"
                      strokeLinecap="round"
                      fill="none"
                      style={{
                        strokeDasharray: "2, 3",
                        strokeDashoffset: "0",
                      }}
                    />
                    <path
                      d="M 40 100 Q 120 60, 200 80 T 340 100"
                      stroke="var(--contrast-color)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      fill="none"
                    />

                    {/* Arrow head - hand drawn triangle */}
                    <path
                      d="M 360 100 L 320 75 L 325 100 L 320 125 Z"
                      fill="var(--contrast-color)"
                      stroke="var(--contrast-color)"
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />

                    {/* Decorative accent dots */}
                    <circle
                      cx="100"
                      cy="80"
                      r="4"
                      fill="var(--contrast-color)"
                      opacity="0.6"
                    />
                    <circle
                      cx="180"
                      cy="75"
                      r="4"
                      fill="var(--contrast-color)"
                      opacity="0.6"
                    />
                  </svg>

                  {/* Text Label */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 md:top-13 md:left-1/2 md:-translate-y-20">
                    <motion.span
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.5 }}
                      viewport={{ once: true }}
                      className="inline-block px-6 py-3 bg-[var(--contrast-color)] text-[var(--primary-bg)] text-sm md:text-base font-black rounded-xl border-3 border-[var(--primary-border-color)] uppercase tracking-wider shadow-[4px_4px_0px_0px_var(--primary-border-color)] whitespace-nowrap transform md:rotate-[-8deg] rotate-0"
                    >
                      We Work With
                    </motion.span>
                  </div>
                </div>
              </motion.div>

              {/* Right Side - Resova Logo */}
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                viewport={{ once: true }}
                className="flex-1 flex justify-center"
              >
                <div className="relative">
                  <div className="w-56 h-56 md:w-72 md:h-72 rounded-3xl bg-[var(--component-bg)] border-4 border-[var(--primary-border-color)] flex items-center justify-center shadow-[10px_10px_0px_0px_var(--primary-border-color)] transform hover:translate-x-2 hover:translate-y-2 hover:shadow-[6px_6px_0px_0px_var(--primary-border-color)] transition-all duration-200 p-10">
                    <img
                      src="/landingPage/resova_logo.webp"
                      alt="Resova"
                      className="w-full h-full object-contain"
                    />
                  </div>

                  {/* Corner accent lines - sketchy style */}
                  <div className="absolute -top-2 -right-4 w-8 h-8 border-t-4 border-r-4 border-[var(--primary-border-color)] rounded-tr-lg"></div>
                  <div className="absolute -bottom-4 -left-2 w-8 h-8 border-b-4 border-l-4 border-[var(--primary-border-color)] rounded-bl-lg"></div>

                  {/* Badge */}
                  <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2">
                    <span className="inline-block px-8 py-3 bg-[var(--contrast-color)] text-[var(--primary-bg)] text-base md:text-lg font-black rounded-full border-4 border-[var(--primary-border-color)] shadow-[6px_6px_0px_0px_var(--primary-border-color)] whitespace-nowrap uppercase tracking-wider">
                      ★ Resova ★
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Bottom Note */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              viewport={{ once: true }}
              className="text-center mt-20 pt-4 border-t-4 border-dashed border-[var(--primary-border-color)]"
            >
              <p className="text-base md:text-lg text-[var(--contrast-color)] font-bold">
                  Specialized exclusively with{" "}
                <span className="font-black underline decoration-4 decoration-[var(--primary-border-color)]">
                  Resova
                </span>{" "}
                booking systems
              </p>
            </motion.div>
          </div>

          {/* Decorative corner elements */}
          <div className="absolute -top-3 -left-3 w-9 h-9 border-4 border-[var(--primary-border-color)] rotate-45 hidden md:block"></div>
          <div className="absolute -bottom-5 -right-5 w-10 h-10 border-4 border-[var(--primary-border-color)] rotate-45 hidden md:block"></div>
        </div>

        {/* More Coming Soon - Subtle */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <p className="text-sm text-[var(--coupons-text-secondary)] italic">
            More integrations launching soon 🚀
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Integration;
