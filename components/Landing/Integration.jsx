"use client";

import { motion } from "framer-motion";

const Integration = () => {
  return (
    <section className="relative py-32 max-sm:!py-26 !pb-16 overflow-hidden landingPageDots bg-[var(--primary-bg)] border-b border-[var(--contrast-color)]/15">
      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8 bg-[var(--primary-bg)]">
        {/* Your content here */}
      </div>
      <div className="mx-auto max-w-7xl px-8 md:px-12 bg-[var(--primary-bg)]">
        {/* Integration Display */}
        <div className="relative">
          {/* Section Header - Positioned at top border */}
          <div className="absolute -top-14 lg:-top-8 left-1/2 max-sm:w-[85%] transform -translate-x-1/2 z-10">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="inline-block bg-[var(--primary-bg)] px-7.5 py-4 border-4 border-[var(--primary-border-color)] rounded-2xl shadow-[6px_6px_0px_0px_var(--primary-border-color)]">
                <h3 className="text-xs md:text-sm min-[1700px]:!text-base font-bold tracking-[0.3em] mb-2 text-[var(--coupons-text-secondary)] uppercase">
                  Integrations
                </h3>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-[var(--contrast-color)]">
                  Packed with all the key integrations you need.
                </h2>
              </div>
            </motion.div>
          </div>

          {/* Main Content Container */}
          <div className="relative bg-[var(--primary-bg)] border-4 border-[var(--primary-border-color)] rounded-2xl md:rounded-3xl pt-16 pb-10 px-6 max-md:pt-30 md:pt-40 md:pb-8 md:px-10 lg:px-20 shadow-[8px_8px_0px_0px_var(--primary-border-color)] md:shadow-[12px_12px_0px_0px_var(--primary-border-color)]">
            <div className="flex flex-col lg:flex-row items-center justify-center gap-12 relative z-10">
              {/* Left Side - Bookeo Logo */}
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="flex-shrink-0"
              >
                <div className="relative">
                  <div className="w-52 h-52 lg:w-60 lg:h-60 rounded-2xl md:rounded-3xl bg-[var(--component-bg)] border-4 border-[var(--primary-border-color)] flex items-center justify-center shadow-[8px_8px_0px_0px_var(--primary-border-color)] md:shadow-[10px_10px_0px_0px_var(--primary-border-color)] transform hover:translate-x-2 hover:translate-y-2 hover:shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:hover:shadow-[6px_6px_0px_0px_var(--primary-border-color)] transition-all duration-200 p-8">
                    <img
                      src="/landingPage/bookeo_logo.webp"
                      alt="Bookeo"
                      className="w-full h-full object-contain mb-1.5"
                    />
                  </div>

                  {/* Corner accent lines - sketchy style */}
                  <div className="absolute -top-2 -left-2 w-6 h-6 md:w-8 md:h-8 border-t-4 border-l-4 border-[var(--primary-border-color)] rounded-tl-lg"></div>
                  <div className="absolute -bottom-4 -right-4.5 w-6 h-6 md:h-8 border-b-4 border-r-4 border-[var(--primary-border-color)] rounded-br-lg"></div>

                  {/* Badge */}
                  <div className="absolute -bottom-6 md:-bottom-8 left-1/2 transform -translate-x-1/2">
                    <span className="inline-block px-5 py-2 md:px-8 md:py-3 bg-[var(--contrast-color)] text-[var(--primary-bg)] text-sm md:text-base lg:text-lg font-black rounded-full border-3 md:border-4 border-[var(--primary-border-color)] shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:shadow-[6px_6px_0px_0px_var(--primary-border-color)] whitespace-nowrap uppercase tracking-wider">
                      ★ Bookeo ★
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Center - Two-Headed Arrow */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                viewport={{ once: true }}
                className="flex-shrink-0 flex justify-center items-center mt-[6%] lg:mt-[10%]"
              >
                <div className="relative w-full max-w-[200px] md:max-w-[280px] lg:max-w-[320px]">
                  <div className="relative w-full max-w-[200px] md:max-w-[280px] lg:max-w-[320px]">
                    <svg
                      className="w-full lg:mt-0 h-24 lg:h-32 rotate-90 lg:rotate-0"
                      viewBox="0 0 400 200"
                      fill="none"
                    >
                      {/* Curved path for large screens */}
                      <path
                        className="hidden lg:block"
                        d="M 50 100 Q 120 60, 200 80 T 350 100"
                        stroke="var(--contrast-color)"
                        strokeWidth="16"
                        strokeLinecap="round"
                        fill="none"
                        style={{
                          strokeDasharray: "2, 3",
                          strokeDashoffset: "0",
                        }}
                      />

                      {/* Straight path for smaller screens */}
                      <path
                        className="lg:hidden"
                        d="M 50 100 L 350 100"
                        stroke="var(--contrast-color)"
                        strokeWidth="16"
                        strokeLinecap="round"
                        fill="none"
                        style={{
                          strokeDasharray: "2, 3",
                          strokeDashoffset: "0",
                        }}
                      />

                      {/* Left arrowhead */}
                      <path
                        d="M 14 100 L 52 76 L 46 100 L 52 124 Z"
                        fill="var(--contrast-color)"
                        stroke="var(--contrast-color)"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        style={{
                          filter: "drop-shadow(0 3px 2px rgba(0, 0, 0, 0.3))",
                        }}
                      />

                      {/* Right arrowhead */}
                      <path
                        d="M 365 100 L 328 76 L 334 100 L 328 124 Z"
                        fill="var(--contrast-color)"
                        stroke="var(--contrast-color)"
                        strokeWidth="3"
                        strokeLinejoin="round"
                        style={{
                          filter: "drop-shadow(0 3px 2px rgba(0, 0, 0, 0.3))",
                        }}
                      />
                    </svg>
                  </div>

                  {/* Text Label */}
                  <div className="absolute top-19/40 left-1/2 -translate-x-1/2 -translate-y-1/2 lg:top-0 lg:-translate-y-12">
                    <motion.span
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.5 }}
                      viewport={{ once: true }}
                      className="inline-block px-6 py-3 bg-[var(--contrast-color)] text-[var(--primary-bg)] text-xs md:text-base font-black rounded-lg md:rounded-xl border-2 md:border-3 border-[var(--primary-border-color)] uppercase tracking-wider shadow-[3px_3px_0px_0px_var(--primary-border-color)] md:shadow-[4px_4px_0px_0px_var(--primary-border-color)] whitespace-nowrap lg:rotate-[4deg]"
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
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
                className="flex-shrink-0"
              >
                <div className="relative">
                  <div className="w-44 h-44 md:w-52 md:h-52 lg:w-60 lg:h-60 rounded-2xl md:rounded-3xl bg-[var(--component-bg)] border-4 border-[var(--primary-border-color)] flex items-center justify-center shadow-[8px_8px_0px_0px_var(--primary-border-color)] md:shadow-[10px_10px_0px_0px_var(--primary-border-color)] transform hover:translate-x-2 hover:translate-y-2 hover:shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:hover:shadow-[6px_6px_0px_0px_var(--primary-border-color)] transition-all duration-200 p-8">
                    <img
                      src="/landingPage/resova_logo.webp"
                      alt="Resova"
                      className="w-full h-full object-contain mb-1.5"
                    />
                  </div>

                  {/* Corner accent lines - sketchy style */}
                  <div className="absolute -top-2 -right-4 w-5 h-6 md:h-8 border-t-4 border-r-4 border-[var(--primary-border-color)] rounded-tr-lg"></div>
                  <div className="absolute -bottom-3 -left-2 w-6 h-6 md:h-8 border-b-4 border-l-4 border-[var(--primary-border-color)] rounded-bl-lg"></div>

                  {/* Badge */}
                  <div className="absolute -bottom-6 md:-bottom-8 left-1/2 transform -translate-x-1/2">
                    <span className="inline-block px-5 py-2 md:px-8 md:py-3 bg-[var(--contrast-color)] text-[var(--primary-bg)] text-sm md:text-base lg:text-lg font-black rounded-full border-3 md:border-4 border-[var(--primary-border-color)] shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:shadow-[6px_6px_0px_0px_var(--primary-border-color)] whitespace-nowrap uppercase tracking-wider">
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
              className="text-center mt-14 lg:mt-20 pt-4 border-t-4 border-dashed border-[var(--primary-border-color)]"
            >
              <p className="text-base md:text-lg min-[1700px]:!text-xl text-[var(--contrast-color)] font-bold">
                Specialized exclusively with{" "}
                <span className="font-black underline decoration-4 decoration-[var(--primary-border-color)]">
                  Bookeo
                </span>{" "}
                and{" "}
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
          <p className="text-sm min-[1700px]:!text-base text-[var(--coupons-text-secondary)] italic">
            More integrations launching soon 🚀
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Integration;
