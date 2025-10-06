"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import FAQItem from "./components/FAQItem";
import faqData from "./components/faqData";

const FAQ = () => {
  const [activeFaq, setActiveFaq] = useState(1);
  const [isExiting, setIsExiting] = useState(false);
  const router = useRouter();

  const handleFaqToggle = (id) => {
    setActiveFaq(activeFaq === id ? 0 : id);
  };

  const handleLinkClick = (e) => {
    e.preventDefault();
    setIsExiting(true);
    setTimeout(() => {
      router.push("/"); // Change to your actual target path
    }, 300); // Duration of exit animation
  };

  return (
    <>
      <AnimatePresence>
        {!isExiting && (
          <motion.section
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="overflow-hidden pb-20 lg:pb-25 xl:pb-30"
          >
            <div className="relative mx-auto max-w-c-1235 px-4 md:px-8 xl:px-0">
              <div className="absolute -bottom-16 -z-1 h-full w-full">
                <Image
                  fill
                  src="/images/shape/shape-dotted-light.svg"
                  alt="Dotted"
                  className="dark:hidden"
                />
                <Image
                  fill
                  src="/images/shape/shape-dotted-light.svg"
                  alt="Dotted"
                  className="hidden dark:block"
                />
              </div>

              <div className="flex flex-wrap gap-8 md:flex-nowrap md:items-center xl:gap-32.5">
                <motion.div
                  variants={{
                    hidden: { opacity: 0, x: -20 },
                    visible: { opacity: 1, x: 0 },
                  }}
                  initial="hidden"
                  whileInView="visible"
                  transition={{ duration: 1, delay: 0.1 }}
                  viewport={{ once: true }}
                  className="animate_left md:w-2/5 lg:w-1/2"
                >
                  <span className="font-medium uppercase text-black">
                    OUR FAQS
                  </span>
                  <h2 className="relative mb-6 text-3xl font-bold text-black xl:text-hero">
                    Frequently Asked{" "}
                    <span className="relative inline-block before:absolute before:bottom-2.5 before:left-0 before:-z-1 before:h-3 before:w-full before:bg-titlebg">
                      Questions
                    </span>
                  </h2>

                  <a
                    href="/"
                    onClick={handleLinkClick}
                    className="group mt-7.5 inline-flex items-center gap-2.5 text-black hover:text-primary"
                  >
                    <span className="duration-300 group-hover:pr-2">
                      Know More
                    </span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M10.4767 6.16701L6.00668 1.69701L7.18501 0.518677L13.6667 7.00034L7.18501 13.482L6.00668 12.3037L10.4767 7.83368H0.333344V6.16701H10.4767Z"
                        fill="currentColor"
                      />
                    </svg>
                  </a>
                </motion.div>

                <motion.div
                  variants={{
                    hidden: { opacity: 0, x: 20 },
                    visible: { opacity: 1, x: 0 },
                  }}
                  initial="hidden"
                  whileInView="visible"
                  transition={{ duration: 1, delay: 0.1 }}
                  viewport={{ once: true }}
                  className="animate_right md:w-3/5 lg:w-1/2"
                >
                  <div className="rounded-lg bg-white shadow-solid-8">
                    {faqData.map((faq, key) => (
                      <FAQItem
                        key={key}
                        faqData={{
                          ...faq,
                          activeFaq,
                          handleFaqToggle,
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};

export default FAQ;
