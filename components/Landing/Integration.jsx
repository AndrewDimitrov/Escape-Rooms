"use client";

import { motion } from "framer-motion";
import { useSmoothScroll } from "./components/ScrollContext";
import { openContactFormWithTopic } from "./BookingForm";

const Integration = () => {
  const scrollTo = useSmoothScroll();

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
              <div className="inline-block bg-[var(--primary-bg)] px-5 lg:px-10 py-4 border-4 border-[var(--primary-border-color)] rounded-2xl shadow-[6px_6px_0px_0px_var(--primary-border-color)]">
                <h3 className="text-xs md:text-sm min-[1700px]:!text-base font-bold tracking-[0.3em] mb-2 text-[var(--coupons-text-secondary)] uppercase">
                  Integrations
                </h3>
                <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-[var(--contrast-color)]">
                  Supported Booking
                  <br className="hidden lg:block" />
                  <span className="inline lg:hidden">&nbsp;</span>
                  Systems
                </h2>
              </div>
            </motion.div>
          </div>

          {/* Main Content Container */}
          <div className="relative bg-[var(--primary-bg)] border-4 border-[var(--primary-border-color)] rounded-2xl md:rounded-3xl pb-10 px-6 pt-26 max-[380px]:pt-32 md:pt-32 lg:pt-40 md:pb-8 md:px-10 lg:px-20 shadow-[8px_8px_0px_0px_var(--primary-border-color)] md:shadow-[12px_12px_0px_0px_var(--primary-border-color)]">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-14 md:gap-16 lg:gap-20 relative z-10">
              {/* Bookeo Logo */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                className="flex-shrink-0"
              >
                <div className="relative">
                  <div className="w-44 h-44 md:w-48 md:h-48 lg:w-52 lg:h-52 rounded-2xl md:rounded-3xl bg-[var(--component-bg)] border-4 border-[var(--primary-border-color)] flex items-center justify-center shadow-[8px_8px_0px_0px_var(--primary-border-color)] md:shadow-[10px_10px_0px_0px_var(--primary-border-color)] transform hover:translate-x-2 hover:translate-y-2 hover:shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:hover:shadow-[6px_6px_0px_0px_var(--primary-border-color)] transition-all duration-200 p-6 md:p-8">
                    <img
                      src="/landingPage/bookeo_logo.webp"
                      alt="Bookeo"
                      width={400}
                      height={400}
                      className="object-contain mb-1.5"
                    />
                  </div>

                  {/* Corner accent lines */}
                  <div className="absolute -top-2 -left-2 w-6 h-6 md:w-8 md:h-8 border-t-4 border-l-4 border-[var(--primary-border-color)] rounded-tl-lg"></div>
                  <div className="absolute -bottom-4 -right-4.5 w-6 h-6 md:h-8 border-b-4 border-r-4 border-[var(--primary-border-color)] rounded-br-lg"></div>

                  {/* Badge */}
                  <div className="absolute -bottom-6 md:-bottom-8 left-1/2 transform -translate-x-1/2">
                    <span className="inline-block px-4 py-2 md:px-6 md:py-2.5 bg-[var(--contrast-color)] text-[var(--primary-bg)] text-xs md:text-sm lg:text-base font-black rounded-full border-3 md:border-4 border-[var(--primary-border-color)] shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:shadow-[6px_6px_0px_0px_var(--primary-border-color)] whitespace-nowrap uppercase tracking-wider">
                      ★ Bookeo ★
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Resova Logo */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                viewport={{ once: true }}
                className="flex-shrink-0"
              >
                <div className="relative">
                  <div className="w-44 h-44 md:w-48 md:h-48 lg:w-52 lg:h-52 rounded-2xl md:rounded-3xl bg-[var(--component-bg)] border-4 border-[var(--primary-border-color)] flex items-center justify-center shadow-[8px_8px_0px_0px_var(--primary-border-color)] md:shadow-[10px_10px_0px_0px_var(--primary-border-color)] transform hover:translate-x-2 hover:translate-y-2 hover:shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:hover:shadow-[6px_6px_0px_0px_var(--primary-border-color)] transition-all duration-200 p-6 md:p-8">
                    <img
                      src="/landingPage/resova_logo.webp"
                      alt="Resova"
                      width={256}
                      height={256}
                      className="object-contain mb-1.5"
                    />
                  </div>

                  {/* Corner accent lines */}
                  <div className="absolute -top-2 -right-4 w-5 h-6 md:h-8 border-t-4 border-r-4 border-[var(--primary-border-color)] rounded-tr-lg"></div>
                  <div className="absolute -bottom-3 -left-2 w-6 h-6 md:h-8 border-b-4 border-l-4 border-[var(--primary-border-color)] rounded-bl-lg"></div>

                  {/* Badge */}
                  <div className="absolute -bottom-6 md:-bottom-8 left-1/2 transform -translate-x-1/2">
                    <span className="inline-block px-4 py-2 md:px-6 md:py-2.5 bg-[var(--contrast-color)] text-[var(--primary-bg)] text-xs md:text-sm lg:text-base font-black rounded-full border-3 md:border-4 border-[var(--primary-border-color)] shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:shadow-[6px_6px_0px_0px_var(--primary-border-color)] whitespace-nowrap uppercase tracking-wider">
                      ★ Resova ★
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Off The Couch Logo */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                viewport={{ once: true }}
                className="flex-shrink-0"
              >
                <div className="relative">
                  <div className="w-44 h-44 md:w-48 md:h-48 lg:w-52 lg:h-52 rounded-2xl md:rounded-3xl bg-[var(--component-bg)] border-4 border-[var(--primary-border-color)] flex items-center justify-center shadow-[8px_8px_0px_0px_var(--primary-border-color)] md:shadow-[10px_10px_0px_0px_var(--primary-border-color)] transform hover:translate-x-2 hover:translate-y-2 hover:shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:hover:shadow-[6px_6px_0px_0px_var(--primary-border-color)] transition-all duration-200 p-6 md:p-8">
                    <img
                      src="/landingPage/offthecouch.webp"
                      alt="Off The Couch"
                      width={250}
                      height={250}
                      className="object-contain mb-1.5 filter-[var(--checkmark-filter)]"
                    />
                  </div>

                  {/* Corner accent lines */}
                  <div className="absolute -top-2 -left-2 w-6 h-6 md:w-8 md:h-8 border-t-4 border-l-4 border-[var(--primary-border-color)] rounded-tl-lg"></div>
                  <div className="absolute -bottom-4 -right-4.5 w-6 h-6 md:h-8 border-b-4 border-r-4 border-[var(--primary-border-color)] rounded-br-lg"></div>

                  {/* Badge */}
                  <div className="absolute -bottom-6 md:-bottom-8 left-1/2 transform -translate-x-1/2">
                    <span className="inline-block px-3 py-2 md:px-5 md:py-2.5 bg-[var(--contrast-color)] text-[var(--primary-bg)] text-xs md:text-sm lg:text-base font-black rounded-full border-3 md:border-4 border-[var(--primary-border-color)] shadow-[4px_4px_0px_0px_var(--primary-border-color)] md:shadow-[6px_6px_0px_0px_var(--primary-border-color)] whitespace-nowrap uppercase tracking-wider">
                      ★ Off The Couch ★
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
                Missing your Booking System? &nbsp;
                <a
                  href="#support"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("support");
                    openContactFormWithTopic("integration");
                  }}
                  className="font-black underline decoration-4 decoration-[var(--primary-border-color)] cursor-pointer"
                >
                  Contact us
                </a>{" "}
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
