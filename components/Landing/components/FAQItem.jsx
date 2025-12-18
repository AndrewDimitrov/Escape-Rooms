"use client";

import { useRef, useEffect, useState } from "react";

const FAQItem = ({ faq, isActive, onToggle }) => {
  const contentRef = useRef(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    }
  }, [faq.answer]);

  // Function to parse HTML string and convert to React elements
  const parseAnswer = (text) => {
    const parts = text.split(/(<a[^>]*>.*?<\/a>)/g);

    return parts.map((part, index) => {
      const linkMatch = part.match(/<a href="([^"]*)"[^>]*>(.*?)<\/a>/);
      if (linkMatch) {
        return (
          <a
            key={index}
            href={linkMatch[1]}
            className="text-[var(--contrast-color)] hover:underline font-semibold underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {linkMatch[2]}
          </a>
        );
      }
      return part;
    });
  };

  return (
    <div className="border-b border-[var(--primary-border-color)] last:border-b-0">
      <button
        onClick={() => onToggle(faq.id)}
        className="w-full px-6 py-5 text-left transition-all duration-300 hover:bg-[var(--secondary-bg)] focus:outline-none group cursor-pointer"
      >
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-base md:text-lg min-[1700px]:!text-xl font-bold text-[var(--contrast-color)] group-hover:translate-x-1 transition-transform duration-300">
            {faq.question}
          </h3>
          <div
            className={`flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full border-2 border-[var(--contrast-color)] transition-all duration-300 ${
              isActive
                ? "rotate-45 bg-[var(--contrast-color)]"
                : "bg-transparent"
            }`}
          >
            <svg
              className={`w-4 h-4 transition-colors duration-300 ${
                isActive
                  ? "text-[var(--primary-bg)]"
                  : "text-[var(--contrast-color)]"
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v16m8-8H4"
              />
            </svg>
          </div>
        </div>
      </button>

      <div
        style={{
          height: isActive ? `${height}px` : "0px",
          transition: "height 300ms ease-in-out, opacity 300ms ease-in-out",
        }}
        className={`overflow-hidden ${isActive ? "opacity-100" : "opacity-0"}`}
      >
        <div ref={contentRef} className="px-6 pb-6 pt-2">
          <p
            className="text-sm md:text-base text-[var(--components-main-color)] leading-relaxed border-l-4 border-[var(--contrast-color)] pl-4"
            style={{ hyphens: "none" }}
          >
            {parseAnswer(faq.answer)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default FAQItem;
