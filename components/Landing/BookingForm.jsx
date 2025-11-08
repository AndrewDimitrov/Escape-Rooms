// BookingForm.jsx - Your contact form component
"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, ChevronDown, MessageSquare } from "lucide-react";

export default function RetroContactForm() {
  const [selectedTopic, setSelectedTopic] = useState("");
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const formRef = useRef(null);

  const topics = [
    { value: "pricing", label: "Pricing & Plans" },
    { value: "technical", label: "Technical Support" },
    { value: "demo", label: "Product Demo" },
    { value: "integration", label: "Request an Integration" },
    { value: "other", label: "Other" },
  ];

  // Listen for custom events from other components
  useEffect(() => {
    const handleOpenTopic = (event) => {
      const { topic } = event.detail;
      const validTopic = topics.find((t) => t.value === topic);

      if (validTopic) {
        setSelectedTopic(topic);
      }
    };

    window.addEventListener("openContactForm", handleOpenTopic);
    return () => window.removeEventListener("openContactForm", handleOpenTopic);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update message when topic changes
  useEffect(() => {
    if (!selectedTopic) return;

    // Generate the default message for a given topic
    const getDefaultMessage = (topic) => {
      switch (topic) {
        case "pricing":
          return `Hello,\n\nI'm looking for more information about your pricing and plans, particularly `;
        case "technical":
          return `Hello,\n\nI'm having a technical issue with `;
        case "demo":
          return `Hello,\n\nI'm interested in scheduling a product demo to better understand `;
        case "integration":
          return `Hello,\n\nI would like to request the addition of a new integration with `;
        case "other":
          return `Hello,\n\nI have a question about `;
        default:
          return `Hello,\n\nI have a question regarding `;
      }
    };

    const newDefaultMessage = getDefaultMessage(selectedTopic);

    // Build a list of all known default message starts
    const knownDefaultStarts = topics
      .map((t) => getDefaultMessage(t.value))
      .filter(Boolean);

    // Check if current message is untouched or starts with a known default
    const isDefaultMessage =
      message.trim() === "" ||
      knownDefaultStarts.some((defaultStart) =>
        message.startsWith(defaultStart)
      );

    if (isDefaultMessage) {
      setMessage(newDefaultMessage);
    }
  }, [selectedTopic, message, topics]);

  const getEmailSubject = (topic) => {
    const subjectMap = {
      pricing: "Pricing & Plans Discussion",
      technical: "Technical Support Request",
      demo: "Product Demo Request",
      integration: "Integration Request",
      other: "Inquiry",
    };
    return `${subjectMap[topic] || "Inquiry"} - Contact Request`;
  };

  const handleSubmit = () => {
    if (!selectedTopic) {
      alert("Please select a topic");
      return;
    }

    if (!message.trim()) {
      alert("Please enter a message");
      return;
    }

    const subject = encodeURIComponent(getEmailSubject(selectedTopic));
    const body = encodeURIComponent(message);
    const mailtoLink = `mailto:support@yourcompany.com?subject=${subject}&body=${body}`;

    window.location.href = mailtoLink;
  };

  const selectedLabel =
    topics.find((t) => t.value === selectedTopic)?.label || "Select a topic...";

  return (
    <motion.div
      ref={formRef}
      id="support"
      className="w-full bg-[var(--primary-bg)] !pb-20 py-12 md:py-16 lg:py-24 px-4 md:px-8 border-b border-[var(--contrast-color)]/15"
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1, ease: "easeOut" }}
    >
      <div className="max-w-3xl mx-auto">
        {/* Support Indicator */}
        <motion.div
          className="flex items-center justify-center gap-2 mb-6"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        >
          <div className="border-2 border-[var(--contrast-color)] bg-[var(--primary-bg)] px-4 py-2 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[var(--contrast-color)]" />
            <span className="font-black text-[var(--contrast-color)] uppercase tracking-wider text-sm min-[1700px]:!text-base">
              Support
            </span>
          </div>
        </motion.div>

        {/* Header */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.5 }}
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[var(--contrast-color)] mb-3 tracking-tight">
            Have Questions? Send Us an Email
          </h2>
          <p className="text-sm sm:text-base min-[1700px]:!text-lg text-[var(--components-main-color)] font-medium">
            Choose a topic and we'll get back to you within ~24 hours
          </p>
        </motion.div>

        {/* Form Card */}
        <motion.div
          className="relative"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.4 }}
        >
          <div className="absolute inset-0 bg-[var(--contrast-color)] transform translate-x-2 translate-y-2"></div>

          <div className="relative bg-[var(--primary-bg)] border-3 border-[var(--contrast-color)] p-6 sm:p-8">
            <div className="space-y-6">
              {/* Topic Selection */}
              <div>
                <label
                  htmlFor="topic"
                  className="block text-sm sm:text-base min-[1700px]:!text-lg font-bold text-[var(--contrast-color)] mb-3 uppercase tracking-wide"
                >
                  What can we help you with?
                </label>

                {/* Custom Select */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full px-4 py-3 border-3 border-[var(--contrast-color)] bg-[var(--component-bg)] text-[var(--contrast-color)] font-bold text-sm sm:text-base min-[1700px]:!text-lg text-left flex items-center justify-between transition-all hover:translate-x-0.5 hover:translate-y-0.5 focus:outline-none focus:ring-1 focus:ring-[var(--contrast-color)] focus:ring-offset-1 cursor-pointer"
                  >
                    <span
                      className={
                        selectedTopic ? "" : "text-[var(--secondary-text)]"
                      }
                    >
                      {selectedLabel}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Dropdown */}
                  {isOpen && (
                    <div className="absolute z-50 w-full mt-2 border-3 border-[var(--contrast-color)] bg-[var(--contrast-color)] text-[var(--primary-bg)] shadow-[0px_2px_20px_2px_var(--secondary-bg)]">
                      {topics.map((topic) => (
                        <button
                          key={topic.value}
                          type="button"
                          onClick={() => {
                            setSelectedTopic(topic.value);
                            setIsOpen(false);
                          }}
                          className={`w-full px-4 py-3 text-left font-bold text-sm sm:text-base min-[1700px]:!text-lg transition-colors border-b-2 border-[var(--contrast-color)] last:border-b-0 cursor-pointer ${
                            selectedTopic === topic.value
                              ? "!bg-[var(--primary-bg)] !text-[var(--contrast-color)]"
                              : "!bg-[var(--contrast-color])] !text-[var(--primary-bg)] hover:!bg-[var(--components-main-color)]"
                          }`}
                        >
                          {topic.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Message Textarea */}
              {selectedTopic && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <label
                    htmlFor="message"
                    className="block text-sm sm:text-base min-[1700px]:!text-lg font-bold text-[var(--contrast-color)] mb-3 uppercase tracking-wide"
                  >
                    Your Message
                  </label>
                  <textarea
                    id="message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={8}
                    className="block w-[97%] mx-auto px-4 py-3 border-3 border-[var(--contrast-color)] bg-[var(--component-bg)] text-[var(--contrast-color)] font-medium text-sm sm:text-base min-[1700px]:!text-lg resize-none focus:outline-none focus:ring-1 focus:ring-[var(--contrast-color)] focus:ring-offset-1"
                    placeholder="Enter your message here..."
                  />
                </div>
              )}

              {/* Submit Button */}
              {selectedTopic && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full bg-[var(--contrast-color)] text-[var(--primary-bg)] min-[1700px]:!text-lg font-bold py-4 px-6 border-3 border-[var(--contrast-color)] transition-all hover:translate-x-1 hover:translate-y-1 active:translate-x-0 active:translate-y-0 flex items-center justify-center gap-2 uppercase tracking-wide text-sm sm:text-base animate-in fade-in slide-in-from-bottom-4 duration-500 cursor-pointer"
                >
                  <Send className="w-5 h-5" />
                  <span>Send Email</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export function openContactFormWithTopic(topic) {
  const event = new CustomEvent("openContactForm", {
    detail: { topic },
  });
  window.dispatchEvent(event);
}
