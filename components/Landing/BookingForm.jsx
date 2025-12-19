"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, ChevronDown, MessageSquare } from "lucide-react";

export default function RetroContactForm() {
  const [selectedTopic, setSelectedTopic] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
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

  const validateForm = () => {
    const newErrors = {};

    if (!selectedTopic) {
      newErrors.topic = "Please select a topic";
    }

    if (!firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (firstName.trim().length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    }

    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (lastName.trim().length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    }

    if (!company.trim()) {
      newErrors.company = "Company name is required";
    }

    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[\d\s\-\+\(\)]+$/.test(phone)) {
      newErrors.phone = "Please enter a valid phone number";
    } else if (phone.replace(/\D/g, "").length < 10) {
      newErrors.phone = "Phone number must be at least 10 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: selectedTopic,
          firstName,
          lastName,
          company,
          email,
          phone,
          message,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Message sent successfully! We'll get back to you soon.");
        // Reset form
        setSelectedTopic("");
        setFirstName("");
        setLastName("");
        setCompany("");
        setEmail("");
        setPhone("");
        setMessage("");
        setErrors({});
      } else {
        alert(data.error || "Failed to send message. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedLabel =
    topics.find((t) => t.value === selectedTopic)?.label || "Select a topic...";

  return (
    <motion.div
      ref={formRef}
      id="support"
      className="w-full bg-[var(--primary-bg)] py-8 md:py-12 lg:py-16 px-4 md:px-8 border-b border-[var(--contrast-color)]/15"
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
            Have Questions? Get In Touch
          </h2>
          <p className="text-sm sm:text-base min-[1700px]:!text-lg text-[var(--components-main-color)] font-medium">
            Fill out the form and we'll get back to you within ~24 hours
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

          <div className="relative bg-[var(--primary-bg)] border-3 border-[var(--contrast-color)] p-4 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Topic Selection */}
              <div>
                <label
                  htmlFor="topic"
                  className="block text-xs sm:text-sm min-[1700px]:!text-base font-bold text-[var(--contrast-color)] mb-2 uppercase tracking-wide"
                >
                  What can we help you with? *
                </label>

                {/* Custom Select */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className={`w-full px-3 py-2 border-3 ${
                      errors.topic
                        ? "border-red-500"
                        : "border-[var(--contrast-color)]"
                    } bg-[var(--component-bg)] text-[var(--contrast-color)] font-bold text-xs sm:text-sm min-[1700px]:!text-base text-left flex items-center justify-between transition-all hover:translate-x-0.5 hover:translate-y-0.5 cursor-pointer`}
                  >
                    <span
                      className={
                        selectedTopic ? "" : "text-[var(--secondary-text)]"
                      }
                    >
                      {selectedLabel}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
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
                            setErrors((prev) => ({ ...prev, topic: "" }));
                          }}
                          className={`w-full px-3 py-2 text-left font-bold text-xs sm:text-sm min-[1700px]:!text-base transition-colors border-b-2 border-[var(--contrast-color)] last:border-b-0 cursor-pointer ${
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
                {errors.topic && (
                  <p className="mt-1 text-xs text-red-500 font-medium">
                    {errors.topic}
                  </p>
                )}
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-xs sm:text-sm min-[1700px]:!text-base font-bold text-[var(--contrast-color)] mb-2 uppercase tracking-wide"
                  >
                    First Name *
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      setErrors((prev) => ({ ...prev, firstName: "" }));
                    }}
                    className={`w-full px-3 py-2 border-3 ${
                      errors.firstName
                        ? "border-red-500"
                        : "border-[var(--contrast-color)]"
                    } bg-[var(--component-bg)] text-[var(--contrast-color)] font-medium text-xs sm:text-sm min-[1700px]:!text-base focus:outline-none`}
                    placeholder="John"
                  />
                  {errors.firstName && (
                    <p className="mt-1 text-xs text-red-500 font-medium">
                      {errors.firstName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-xs sm:text-sm min-[1700px]:!text-base font-bold text-[var(--contrast-color)] mb-2 uppercase tracking-wide"
                  >
                    Last Name *
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      setErrors((prev) => ({ ...prev, lastName: "" }));
                    }}
                    className={`w-full px-3 py-2 border-3 ${
                      errors.lastName
                        ? "border-red-500"
                        : "border-[var(--contrast-color)]"
                    } bg-[var(--component-bg)] text-[var(--contrast-color)] font-medium text-xs sm:text-sm min-[1700px]:!text-base focus:outline-none`}
                    placeholder="Doe"
                  />
                  {errors.lastName && (
                    <p className="mt-1 text-xs text-red-500 font-medium">
                      {errors.lastName}
                    </p>
                  )}
                </div>
              </div>

              {/* Company Name */}
              <div>
                <label
                  htmlFor="company"
                  className="block text-xs sm:text-sm min-[1700px]:!text-base font-bold text-[var(--contrast-color)] mb-2 uppercase tracking-wide"
                >
                  Company Name *
                </label>
                <input
                  type="text"
                  id="company"
                  value={company}
                  onChange={(e) => {
                    setCompany(e.target.value);
                    setErrors((prev) => ({ ...prev, company: "" }));
                  }}
                  className={`w-full px-3 py-2 border-3 ${
                    errors.company
                      ? "border-red-500"
                      : "border-[var(--contrast-color)]"
                  } bg-[var(--component-bg)] text-[var(--contrast-color)] font-medium text-xs sm:text-sm min-[1700px]:!text-base focus:outline-none`}
                  placeholder="Escape Room Inc."
                />
                {errors.company && (
                  <p className="mt-1 text-xs text-red-500 font-medium">
                    {errors.company}
                  </p>
                )}
              </div>

              {/* Email and Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs sm:text-sm min-[1700px]:!text-base font-bold text-[var(--contrast-color)] mb-2 uppercase tracking-wide"
                  >
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: "" }));
                    }}
                    className={`w-full px-3 py-2 border-3 ${
                      errors.email
                        ? "border-red-500"
                        : "border-[var(--contrast-color)]"
                    } bg-[var(--component-bg)] text-[var(--contrast-color)] font-medium text-xs sm:text-sm min-[1700px]:!text-base focus:outline-none`}
                    placeholder="john@gmail.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-500 font-medium">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="block text-xs sm:text-sm min-[1700px]:!text-base font-bold text-[var(--contrast-color)] mb-2 uppercase tracking-wide"
                  >
                    Phone *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setErrors((prev) => ({ ...prev, phone: "" }));
                    }}
                    className={`w-full px-3 py-2 border-3 ${
                      errors.phone
                        ? "border-red-500"
                        : "border-[var(--contrast-color)]"
                    } bg-[var(--component-bg)] text-[var(--contrast-color)] font-medium text-xs sm:text-sm min-[1700px]:!text-base focus:outline-none`}
                    placeholder="+1 (555) 123-4567"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-red-500 font-medium">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Optional Message */}
              <div>
                <label
                  htmlFor="message"
                  className="block text-xs sm:text-sm min-[1700px]:!text-base font-bold text-[var(--contrast-color)] mb-2 uppercase tracking-wide"
                >
                  Additional Message (Optional)
                </label>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  className="block w-full px-3 py-2 border-3 border-[var(--contrast-color)] bg-[var(--component-bg)] text-[var(--contrast-color)] font-medium text-xs sm:text-sm min-[1700px]:!text-base resize-none focus:outline-none"
                  placeholder="Tell us more about your inquiry..."
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[var(--contrast-color)] text-[var(--primary-bg)] min-[1700px]:!text-base font-bold py-3 px-6 border-3 border-[var(--contrast-color)] transition-all hover:translate-x-1 hover:translate-y-1 active:translate-x-0 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 uppercase tracking-wide text-xs sm:text-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
              </button>
            </form>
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
