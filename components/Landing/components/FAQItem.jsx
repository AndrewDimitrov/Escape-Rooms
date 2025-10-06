"use client";

import { motion, AnimatePresence } from "framer-motion";

const FAQItem = ({ faqData }) => {
  const { activeFaq, id, handleFaqToggle, quest, ans } = faqData;
  const isOpen = activeFaq === id;

  return (
    <div className="flex flex-col border-b border-stroke last-of-type:border-none overflow-hidden">
      {/* Question Button */}
      <button
        onClick={() => handleFaqToggle(id)}
        className="flex cursor-pointer items-center justify-between px-6 py-5 text-metatitle3 font-medium text-black lg:px-9 lg:py-7.5"
      >
        {quest}

        {isOpen ? (
          // Minus icon
          <svg
            width="18"
            height="4"
            viewBox="0 0 18 4"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M17.1666 0.833374H10.1666H7.83331H0.833313V3.16671H7.83331H10.1666H17.1666V0.833374Z"
              fill="currentColor"
            />
          </svg>
        ) : (
          // Plus icon
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M7.83331 7.83337V0.833374H10.1666V7.83337H17.1666V10.1667H10.1666V17.1667H7.83331V10.1667H0.833313V7.83337H7.83331Z"
              fill="currentColor"
            />
          </svg>
        )}
      </button>

      {/* Animated Answer */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="faq-answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden border-t border-stroke px-6 lg:px-9"
          >
            <div className="py-5 lg:py-7.5 text-slate-600">{ans}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FAQItem;
