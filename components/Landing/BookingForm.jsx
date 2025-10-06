"use client";

import { useState } from "react";
import { Phone, Mail, ChevronDown, Sparkles } from "lucide-react";

export default function CallBookingForm() {
  const [contactMethod, setContactMethod] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [city, setCity] = useState("");
  const [platform, setPlatform] = useState("");

  const topics = [
    { value: "general", label: "General Questions" },
    { value: "pricing", label: "Pricing & Plans" },
    { value: "technical", label: "Technical Support" },
    { value: "demo", label: "Product Demo" },
    { value: "consultation", label: "Custom Consultation" },
    { value: "other", label: "Other" },
  ];

  const platforms = [
    { value: "zoom", label: "Zoom" },
    { value: "meet", label: "Google Meet" },
    { value: "teams", label: "Microsoft Teams" },
    { value: "phone", label: "Phone Call" },
    { value: "other", label: "Other" },
  ];

  const getEmailSubject = (topic) => {
    const subjectMap = {
      general: "General Questions",
      pricing: "Pricing & Plans Discussion",
      technical: "Technical Support Request",
      demo: "Product Demo Request",
      consultation: "Consultation Request",
      other: "Inquiry",
    };
    return `${subjectMap[topic] || "Inquiry"} - Contact Request`;
  };

  const getEmailBody = (topic, method, city, platform) => {
    if (method === "call") {
      return `Hello,

I would like to schedule a call to discuss: ${
        topics.find((t) => t.value === topic)?.label || "my inquiry"
      }

Location (City): ${city}
Preferred Platform: ${
        platforms.find((p) => p.value === platform)?.label || platform
      }

Please suggest available times based on my timezone.

Additional details:
[Please add any specific questions or requirements]

Best regards`;
    } else {
      return `Hello,

I have a question regarding: ${
        topics.find((t) => t.value === topic)?.label || "your services"
      }

  Details:
  [Please describe your question or inquiry]

  Best regards`;
    }
  };

  const handleSubmit = () => {
    if (!contactMethod || !selectedTopic) {
      alert("Please select a contact method and topic");
      return;
    }

    if (contactMethod === "call" && (!city || !platform)) {
      alert("Please fill in your city and preferred platform");
      return;
    }

    const subject = encodeURIComponent(getEmailSubject(selectedTopic));
    const body = encodeURIComponent(
      getEmailBody(selectedTopic, contactMethod, city, platform)
    );
    const mailtoLink = `mailto:support@yourcompany.com?subject=${subject}&body=${body}`;

    window.location.href = mailtoLink;
  };

  return (
    <div
      id="support"
      className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4 shadow-lg">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-3">
            Have any other questions?
          </h2>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            We're here to help. Choose how you'd like to reach out.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-gray-100 p-8 md:p-10">
          <div className="space-y-6">
            {/* Contact Method Selection */}
            <div>
              <label className="block text-base font-semibold text-gray-800 mb-4">
                How would you like to coomunicate?
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setContactMethod("call")}
                  className={`
                    group relative flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all duration-300
                    ${
                      contactMethod === "call"
                        ? "border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg scale-105"
                        : "border-gray-200 bg-white hover:border-blue-300 hover:shadow-md hover:scale-102"
                    }
                  `}
                >
                  <div
                    className={`
                    w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-all duration-300
                    ${
                      contactMethod === "call"
                        ? "bg-blue-500 shadow-md"
                        : "bg-gray-100 group-hover:bg-blue-100"
                    }
                  `}
                  >
                    <Phone
                      className={`w-6 h-6 transition-colors ${
                        contactMethod === "call"
                          ? "text-white"
                          : "text-gray-600 group-hover:text-blue-600"
                      }`}
                    />
                  </div>
                  <span
                    className={`text-base font-semibold transition-colors ${
                      contactMethod === "call"
                        ? "text-blue-700"
                        : "text-gray-700"
                    }`}
                  >
                    Schedule a Call
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    Live conversation
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setContactMethod("email")}
                  className={`
                    group relative flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all duration-300
                    ${
                      contactMethod === "email"
                        ? "border-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 shadow-lg scale-105"
                        : "border-gray-200 bg-white hover:border-purple-300 hover:shadow-md hover:scale-102"
                    }
                  `}
                >
                  <div
                    className={`
                    w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-all duration-300
                    ${
                      contactMethod === "email"
                        ? "bg-purple-500 shadow-md"
                        : "bg-gray-100 group-hover:bg-purple-100"
                    }
                  `}
                  >
                    <Mail
                      className={`w-6 h-6 transition-colors ${
                        contactMethod === "email"
                          ? "text-white"
                          : "text-gray-600 group-hover:text-purple-600"
                      }`}
                    />
                  </div>
                  <span
                    className={`text-base font-semibold transition-colors ${
                      contactMethod === "email"
                        ? "text-purple-700"
                        : "text-gray-700"
                    }`}
                  >
                    Send an Email
                  </span>
                  <span className="text-xs text-gray-500 mt-1">
                    Written message
                  </span>
                </button>
              </div>
            </div>

            {/* Animated Content */}
            {contactMethod && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Topic Selection */}
                <div>
                  <label
                    htmlFor="topic"
                    className="block text-base font-semibold text-gray-800 mb-3"
                  >
                    What can we help you with?
                  </label>
                  <div className="relative">
                    <select
                      id="topic"
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
                      className="w-full px-5 py-4 pr-12 border-2 border-gray-200 rounded-xl appearance-none bg-white text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
                    >
                      <option value="">Choose a topic...</option>
                      {topics.map((topic) => (
                        <option key={topic.value} value={topic.value}>
                          {topic.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Call-specific fields */}
                {contactMethod === "call" && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label
                          htmlFor="city"
                          className="block text-base font-semibold text-gray-800 mb-3"
                        >
                          Your City
                        </label>
                        <input
                          id="city"
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="New York, London, Tokyo..."
                          className="w-full px-5 py-4 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300 font-medium"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="platform"
                          className="block text-base font-semibold text-gray-800 mb-3"
                        >
                          Preferred Platform
                        </label>
                        <div className="relative">
                          <select
                            id="platform"
                            value={platform}
                            onChange={(e) => setPlatform(e.target.value)}
                            className="w-full px-5 py-4 pr-12 border-2 border-gray-200 rounded-xl appearance-none bg-white text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all hover:border-gray-300"
                          >
                            <option value="">Select...</option>
                            {platforms.map((p) => (
                              <option key={p.value} value={p.value}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    <div className="relative overflow-hidden p-5 bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-100 rounded-xl">
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center mt-0.5">
                          <span className="text-white text-xs font-bold">
                            i
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          We'll coordinate the perfect time based on your
                          timezone and send you a calendar invite with all the
                          details.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                {selectedTopic &&
                  (contactMethod === "email" ||
                    (contactMethod === "call" && city && platform)) && (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-5 px-6 rounded-xl transition-all shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center space-x-3 animate-in fade-in slide-in-from-bottom-4 duration-500"
                    >
                      <Mail className="w-5 h-5" />
                      <span className="text-lg">Get in Touch</span>
                    </button>
                  )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Text */}
        <p className="text-center text-sm text-gray-500 mt-6">
          We typically respond within 24 hours
        </p>
      </div>
    </div>
  );
}
