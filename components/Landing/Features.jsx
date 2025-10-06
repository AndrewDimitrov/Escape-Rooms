"use client";

import React, { useState, useEffect, useRef } from "react";

export default function FeaturesTimeline() {
  const [fillPercent, setFillPercent] = useState(0);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [timelineStyle, setTimelineStyle] = useState({ top: 0, height: 0 });
  const [isScrolling, setIsScrolling] = useState(false);
  const containerRef = useRef(null);
  const dotRefs = useRef([]);
  const scrollTimeoutRef = useRef(null);

  useEffect(() => {
    const updateTimelinePosition = () => {
      if (!containerRef.current || dotRefs.current.length === 0) return;

      const firstDot = dotRefs.current[0];
      const lastDot = dotRefs.current[dotRefs.current.length - 1];

      if (!firstDot || !lastDot) return;

      const containerTop = containerRef.current.offsetTop;
      const firstDotTop = firstDot.offsetTop;
      const lastDotTop = lastDot.offsetTop;

      // Position line from center of first dot to center of last dot
      const firstDotCenter = firstDotTop + firstDot.offsetHeight / 2;
      const lastDotCenter = lastDotTop + lastDot.offsetHeight / 2;

      setTimelineStyle({
        top: firstDotCenter,
        height: lastDotCenter - firstDotCenter,
      });
    };

    // Update on mount and resize
    updateTimelinePosition();
    window.addEventListener("resize", updateTimelinePosition);

    // Small delay to ensure dots are rendered
    const timer = setTimeout(updateTimelinePosition, 75);

    return () => {
      window.removeEventListener("resize", updateTimelinePosition);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || timelineStyle.height === 0) return;

      const viewportMiddle = window.innerHeight / 2;

      // Get positions of first and last dots
      const firstDot = dotRefs.current[0];
      const lastDot = dotRefs.current[dotRefs.current.length - 1];

      if (!firstDot || !lastDot) return;

      const firstDotRect = firstDot.getBoundingClientRect();
      const lastDotRect = lastDot.getBoundingClientRect();

      // Calculate the timeline height (distance between first and last dot centers)
      const firstDotCenter = firstDotRect.top + firstDotRect.height / 2;
      const lastDotCenter = lastDotRect.top + lastDotRect.height / 2;
      const timelineHeight = lastDotCenter - firstDotCenter;

      // Find closest dot first to determine fill
      let closestIdx = -1;
      let closestDist = Infinity;

      dotRefs.current.forEach((dot, index) => {
        if (!dot) return;
        const dotRect = dot.getBoundingClientRect();
        const dotCenter = dotRect.top + dotRect.height / 2;
        const distance = Math.abs(viewportMiddle - dotCenter);

        if (distance < closestDist) {
          closestDist = distance;
          closestIdx = index;
        }
      });

      // Calculate fill percentage - stop at active dot
      if (closestIdx !== -1 && closestDist < 50) {
        // Fill up to the active dot
        const activeDot = dotRefs.current[closestIdx];
        if (activeDot) {
          const activeDotRect = activeDot.getBoundingClientRect();
          const activeDotCenter = activeDotRect.top + activeDotRect.height / 2;
          const scrolledToActive = viewportMiddle - firstDotCenter;
          const activePosition = activeDotCenter - firstDotCenter;
          const percent = Math.max(
            0,
            Math.min(100, (activePosition / timelineHeight) * 100)
          );
          setFillPercent(percent);
        }
      } else {
        // Normal fill behavior when not near a dot
        const scrolledPastFirst = viewportMiddle - firstDotCenter;
        const percent = Math.max(
          0,
          Math.min(100, (scrolledPastFirst / timelineHeight) * 100)
        );
        setFillPercent(percent);
      }

      // Find closest dot to viewport middle
      let closestIndex = -1;
      let closestDistance = Infinity;

      dotRefs.current.forEach((dot, index) => {
        if (!dot) return;
        const dotRect = dot.getBoundingClientRect();
        const dotCenter = dotRect.top + dotRect.height / 2;
        const distance = Math.abs(viewportMiddle - dotCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      // Set active if within threshold
      if (closestDistance < 50) {
        setActiveIndex(closestIndex);
      } else {
        setActiveIndex(-1);
      }
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [timelineStyle, isScrolling]);

  const features = [
    {
      side: "left",
      title: "Intelligent Analytics Dashboard",
      description:
        "Visualize complex data patterns with our advanced analytics engine. Get actionable insights through beautiful charts, real-time metrics, and predictive modeling that helps you make informed decisions faster.",
      icon: "📊",
      color: "from-blue-500 to-cyan-500",
    },
    {
      side: "right",
      title: "Universal Integration Hub",
      description:
        "Seamlessly connect with over 1,000+ tools and services. Our integration platform syncs automatically with your existing workflow, eliminating data silos and streamlining your operations.",
      icon: "🔗",
      color: "from-purple-500 to-pink-500",
    },
    {
      side: "left",
      title: "Military-Grade Security",
      description:
        "Your data deserves the highest level of protection. We employ end-to-end encryption, multi-factor authentication, and compliance with industry standards including SOC 2, GDPR, and HIPAA.",
      icon: "🔒",
      color: "from-green-500 to-emerald-500",
    },
    {
      side: "right",
      title: "Real-Time Team Collaboration",
      description:
        "Break down communication barriers with integrated chat, video conferencing, and document collaboration. Share ideas, provide feedback, and work together as if you're in the same room.",
      icon: "👥",
      color: "from-orange-500 to-red-500",
    },
  ];

  return (
    <div
      id="features"
      className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 py-20"
    >
      <div className="max-w-6xl mx-auto px-6">
        <h2 className="text-5xl font-bold text-center mb-4 text-slate-800">
          Powerful Features Built for You
        </h2>
        <p className="text-center text-slate-600 mb-20 text-lg max-w-2xl mx-auto">
          Discover how our platform transforms the way you work with
          cutting-edge technology and intuitive design
        </p>

        <div ref={containerRef} className="relative">
          {/* Central Timeline - Desktop */}
          <div
            className="hidden md:block absolute left-1/2 w-1 -ml-0.5"
            style={{
              top: `${timelineStyle.top}px`,
              height: `${timelineStyle.height}px`,
            }}
          >
            {/* Background line with glow */}
            <div className="absolute inset-0 bg-slate-300 shadow-lg rounded-full"></div>
            {/* Filled line with gradient and glow */}
            <div
              className="absolute top-0 left-0 right-0 bg-gradient-to-b from-orange-500 via-orange-600 to-red-600 transition-all duration-100 ease-out shadow-xl rounded-full"
              style={{
                height: `${fillPercent}%`,
                boxShadow: "0 0 20px rgba(249, 115, 22, 0.6)",
              }}
            ></div>
          </div>

          {/* Central Timeline - Mobile */}
          <div
            className="md:hidden absolute left-8 w-1"
            style={{
              top: `${timelineStyle.top}px`,
              height: `${timelineStyle.height}px`,
            }}
          >
            <div className="absolute inset-0 bg-slate-300 rounded-full"></div>
            <div
              className="absolute top-0 left-0 right-0 bg-gradient-to-b from-orange-500 via-orange-600 to-red-600 transition-all duration-100 ease-out rounded-full"
              style={{ height: `${fillPercent}%` }}
            ></div>
          </div>

          {/* Features */}
          <div className="space-y-8 md:space-y-16">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`flex items-center ${
                  feature.side === "left"
                    ? "md:justify-start"
                    : "md:justify-end"
                } justify-start md:flex-row`}
              >
                {/* Desktop Layout */}
                <div
                  className={`hidden md:block w-5/12 ${
                    feature.side === "left"
                      ? "pr-12 text-right"
                      : "pl-12 text-left"
                  }`}
                >
                  <div
                    className={`group bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border-2 ${
                      activeIndex === index
                        ? "border-orange-500 shadow-2xl scale-105 -translate-y-1"
                        : "border-slate-200"
                    } hover:scale-105 hover:-translate-y-1`}
                  >
                    <div
                      className={`inline-block text-5xl mb-4 bg-gradient-to-br ${feature.color} bg-clip-text text-transparent`}
                    >
                      {feature.icon}
                    </div>
                    <h3
                      className={`text-2xl font-bold mb-3 transition-colors ${
                        activeIndex === index
                          ? "text-orange-600"
                          : "text-slate-800 group-hover:text-orange-600"
                      }`}
                    >
                      {feature.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                    <div
                      className={`mt-4 h-1 transition-all duration-500 bg-gradient-to-r ${
                        feature.color
                      } rounded-full ${
                        activeIndex === index
                          ? "w-full"
                          : "w-0 group-hover:w-full"
                      }`}
                    ></div>
                  </div>
                </div>

                {/* Mobile Layout */}
                <div className="md:hidden w-full pl-16 pr-4">
                  <div
                    className={`group bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border-2 ${
                      activeIndex === index
                        ? "border-orange-500 shadow-xl"
                        : "border-slate-200"
                    }`}
                  >
                    <div
                      className={`inline-block text-4xl mb-3 bg-gradient-to-br ${feature.color} bg-clip-text text-transparent`}
                    >
                      {feature.icon}
                    </div>
                    <h3
                      className={`text-xl font-bold mb-2 transition-colors ${
                        activeIndex === index
                          ? "text-orange-600"
                          : "text-slate-800"
                      }`}
                    >
                      {feature.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>

                {/* Dot on timeline - Desktop */}
                <div
                  ref={(el) => (dotRefs.current[index] = el)}
                  className={`hidden md:block absolute left-1/2 -ml-4 w-8 h-8 bg-gradient-to-br from-orange-400 to-red-600 rounded-full border-4 border-white shadow-xl z-10 transition-transform duration-300 ${
                    activeIndex === index ? "scale-150 animate-scale-only" : ""
                  }`}
                ></div>

                {/* Dot on timeline - Mobile */}
                <div
                  className={`md:hidden absolute left-5 w-6 h-6 bg-gradient-to-br from-orange-400 to-red-600 rounded-full border-4 border-white shadow-lg z-10 transition-transform duration-300 ${
                    activeIndex === index ? "scale-125" : ""
                  }`}
                ></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
