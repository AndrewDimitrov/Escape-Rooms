"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import RetroButton from "./components/RetroButton";

export default function Features() {
  const [fillPercent, setFillPercent] = useState(0);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [timelineStyle, setTimelineStyle] = useState({ top: 0, height: 0 });
  const containerRef = useRef(null);
  const dotRefs = useRef([]);

  useEffect(() => {
    const updateTimelinePosition = () => {
      if (!containerRef.current || dotRefs.current.length === 0) return;

      const firstDot = dotRefs.current[0];
      const lastDot = dotRefs.current[dotRefs.current.length - 1];

      if (!firstDot || !lastDot) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const firstDotRect = firstDot.getBoundingClientRect();
      const lastDotRect = lastDot.getBoundingClientRect();

      const firstDotCenter =
        firstDotRect.top - containerRect.top + firstDotRect.height / 2;
      const lastDotCenter =
        lastDotRect.top - containerRect.top + lastDotRect.height / 2;

      setTimelineStyle({
        top: firstDotCenter,
        height: lastDotCenter - firstDotCenter,
      });
    };

    updateTimelinePosition();
    window.addEventListener("resize", updateTimelinePosition);

    const timer = setTimeout(updateTimelinePosition, 50);

    return () => {
      window.removeEventListener("resize", updateTimelinePosition);
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    let ticking = false;
    let lastScrollY = window.scrollY;
    let cachedRects = null;
    let cacheTime = 0;
    const CACHE_DURATION = 100; // Cache rects for 100ms to reduce getBoundingClientRect calls

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    const handleScroll = () => {
      if (!containerRef.current || timelineStyle.height === 0) return;

      const now = Date.now();
      const scrollDelta = Math.abs(window.scrollY - lastScrollY);
      lastScrollY = window.scrollY;

      // Skip update if scroll delta is tiny (reduces unnecessary calculations)
      if (scrollDelta < 1) return;

      const viewportMiddle = window.innerHeight / 2;

      const firstDot = dotRefs.current[0];
      const lastDot = dotRefs.current[dotRefs.current.length - 1];

      if (!firstDot || !lastDot) return;

      // Use cached rects if available and fresh
      if (!cachedRects || now - cacheTime > CACHE_DURATION) {
        cachedRects = {
          first: firstDot.getBoundingClientRect(),
          last: lastDot.getBoundingClientRect(),
          dots: dotRefs.current.map((dot) =>
            dot ? dot.getBoundingClientRect() : null
          ),
        };
        cacheTime = now;
      }

      const firstDotCenter =
        cachedRects.first.top + cachedRects.first.height / 2;
      const lastDotCenter = cachedRects.last.top + cachedRects.last.height / 2;
      const timelineHeight = lastDotCenter - firstDotCenter;

      let closestIdx = -1;
      let closestDist = Infinity;

      // Use cached rects for distance calculations
      cachedRects.dots.forEach((dotRect, index) => {
        if (!dotRect) return;
        const dotCenter = dotRect.top + dotRect.height / 2;
        const distance = Math.abs(viewportMiddle - dotCenter);

        if (distance < closestDist) {
          closestDist = distance;
          closestIdx = index;
        }
      });

      if (closestIdx !== -1 && closestDist < 100) {
        const activeDotRect = cachedRects.dots[closestIdx];
        if (activeDotRect) {
          const activeDotCenter = activeDotRect.top + activeDotRect.height / 2;
          const activePosition = activeDotCenter - firstDotCenter;
          const percent = Math.max(
            0,
            Math.min(100, (activePosition / timelineHeight) * 100)
          );
          setFillPercent((prev) =>
            Math.abs(prev - percent) > 0.5 ? percent : prev
          );
          setActiveIndex((prev) => (prev !== closestIdx ? closestIdx : prev));
        }
      } else {
        const scrolledPastFirst = viewportMiddle - firstDotCenter;
        const percent = Math.max(
          0,
          Math.min(100, (scrolledPastFirst / timelineHeight) * 100)
        );
        setFillPercent((prev) =>
          Math.abs(prev - percent) > 0.5 ? percent : prev
        );
        setActiveIndex(-1);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => {
      cachedRects = null; // Invalidate cache on resize
      onScroll();
    });

    handleScroll(); // Initial position

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [timelineStyle]);

  const features = [
    {
      side: "left",
      title: "Intelligent Analytics Dashboard",
      description:
        "Visualize complex data patterns with our advanced analytics engine. Get actionable insights through beautiful charts, real-time metrics, and predictive modeling.",
      icon: "📊",
      accent: "var(--contrast-color)",
      hasImage: false,
    },
    {
      side: "right",
      title: "Universal Integration Hub",
      description:
        "Seamlessly connect with over 1,000+ tools and services. Our integration platform syncs automatically with your existing workflow, eliminating data silos.",
      icon: "🔗",
      accent: "var(--contrast-color)",
      hasImage: false,
    },
    {
      side: "left",
      title: "Military-Grade Security",
      description:
        "Your data deserves the highest level of protection. We employ end-to-end encryption, multi-factor authentication, and compliance with industry standards.",
      icon: "🔒",
      accent: "var(--contrast-color)",
      hasImage: false,
    },
    {
      side: "right",
      title: "Real-Time Team Collaboration",
      description:
        "Break down communication barriers with integrated chat, video conferencing, and document collaboration. Work together as if you're in the same room.",
      icon: "👥",
      accent: "var(--contrast-color)",
      hasImage: false,
    },
  ];

  return (
    <div
      id="features"
      className="min-h-screen bg-[var(--primary-bg)] py-16 md:py-24 relative overflow-hidden"
    >
      {/* Retro grid background */}
      <div className="absolute inset-0 pointer-events-none border-b border-[var(--contrast-color)]/15">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `
              linear-gradient(#C8C8C84D 0px, transparent 2px),
              linear-gradient(90deg, #C8C8C84D 0px, transparent 2px)
            `,
            backgroundSize: "60px 60px",
            boxSizing: "border-box",
          }}
        />
      </div>

      <div className="max-w-6xl min-[1700px]:max-w-[1400px] mx-auto px-4 md:px-6 relative z-10">
        {/* Header */}
        <motion.div
          className="text-center mb-16 md:mb-20 min-[1700px]:!mb-28 relative"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          <h2 className="text-4xl md:text-6xl min-[1700px]:!text-7xl font-black text-[var(--contrast-color)] mb-3 tracking-tight font-mono uppercase">
            Powerful Features
          </h2>
          <p className="text-[var(--secondary-text)] mt-5 text-base md:text-lg min-[1700px]:!text-xl max-w-2xl min-[1700px]:max-w-4xl mx-auto font-mono">
            [ Built for the future, inspired by the past ]
          </p>
        </motion.div>

        <div ref={containerRef} className="relative">
          {/* Central Timeline - Desktop */}
          <div
            className="hidden lg:block absolute left-1/2 w-1 -ml-0.5"
            style={{
              top: `${timelineStyle.top}px`,
              height: `${timelineStyle.height}px`,
            }}
          >
            <div className="absolute inset-0 bg-[var(--secondary-text)] opacity-30"></div>
            <div
              className="absolute top-0 left-0 right-0 bg-[var(--contrast-color)] transition-all duration-100 ease-out"
              style={{
                height: `${fillPercent}%`,
                boxShadow: "0 0 10px var(--contrast-color)",
              }}
            ></div>
          </div>

          {/* Features */}
          <div className="space-y-12 lg:space-y-24">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`flex items-center ${
                  feature.side === "left"
                    ? "lg:justify-start"
                    : "lg:justify-end"
                } justify-end relative`}
              >
                {/* Desktop Layout */}
                {!feature.hasImage ? (
                  // Layout WITHOUT image - original behavior
                  <motion.div
                    className={`hidden lg:block w-5/12 ${
                      feature.side === "left"
                        ? "pr-12 text-right"
                        : "pl-12 text-left"
                    }`}
                    initial={{
                      opacity: 0,
                      x: feature.side === "left" ? -50 : 50,
                    }}
                    whileInView={{
                      opacity: 1,
                      x: 0,
                    }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={{ duration: 0.8 }}
                  >
                    <div
                      key={index}
                      className={`group bg-[var(--component-bg)] p-6 lg:p-8 relative transition-all duration-300 font-mono
                      ${activeIndex === index ? "scale-105" : ""}`}
                      style={{
                        border: `3px solid ${
                          activeIndex === index
                            ? feature.accent
                            : "var(--primary-border-color)"
                        }`,
                        boxShadow:
                          activeIndex === index
                            ? `8px 8px 0px ${feature.accent}`
                            : "4px 4px 0px var(--primary-border-color)",
                      }}
                    >
                      <div
                        className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2"
                        style={{ borderColor: feature.accent }}
                      ></div>
                      <div
                        className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2"
                        style={{ borderColor: feature.accent }}
                      ></div>
                      <div
                        className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2"
                        style={{ borderColor: feature.accent }}
                      ></div>
                      <div
                        className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2"
                        style={{ borderColor: feature.accent }}
                      ></div>

                      <div className="text-4xl lg:text-5xl mb-4">
                        {feature.icon}
                      </div>
                      <h3
                        className={`text-xl lg:text-2xl min-[1700px]:!text-[28px] font-black mb-3 tracking-tight transition-colors uppercase`}
                        style={{
                          color:
                            activeIndex === index
                              ? feature.accent
                              : "var(--contrast-color)",
                        }}
                      >
                        {feature.title}
                      </h3>
                      <p className="text-[var(--components-main-color)] leading-relaxed text-sm lg:text-base min-[1700px]:!text-lg">
                        {feature.description}
                      </p>
                      <div
                        className="mt-4 text-xs min-[1700px]:!text-[14px] tracking-widest"
                        style={{ color: feature.accent }}
                      >
                        [ {String(index + 1).padStart(2, "0")} ]
                      </div>
                    </div>
                  </motion.div>
                ) : (
                  // Layout WITH image - wrapper containing card and image
                  <motion.div
                    className={`hidden lg:flex w-5/12 flex-col relative ${
                      feature.side === "left"
                        ? "pr-12 items-end"
                        : "pl-12 items-start"
                    }`}
                    initial={{
                      opacity: 0,
                      x: feature.side === "left" ? -50 : 50,
                    }}
                    whileInView={{
                      opacity: 1,
                      x: 0,
                    }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={{ duration: 0.8 }}
                  >
                    {/* Card */}
                    <div
                      className={`group bg-[var(--component-bg)] p-6 lg:p-8 relative transition-all duration-300 font-mono w-full
                        ${activeIndex === index ? "scale-105" : ""}`}
                      style={{
                        border: `3px solid ${
                          activeIndex === index
                            ? feature.accent
                            : "var(--primary-border-color)"
                        }`,
                        boxShadow:
                          activeIndex === index
                            ? `8px 8px 0px ${feature.accent}`
                            : "4px 4px 0px var(--primary-border-color)",
                      }}
                    >
                      <div
                        className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2"
                        style={{ borderColor: feature.accent }}
                      ></div>
                      <div
                        className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2"
                        style={{ borderColor: feature.accent }}
                      ></div>
                      <div
                        className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2"
                        style={{ borderColor: feature.accent }}
                      ></div>
                      <div
                        className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2"
                        style={{ borderColor: feature.accent }}
                      ></div>

                      <div
                        className={`text-4xl lg:text-5xl mb-4 ${
                          feature.side === "left" ? "text-right" : "text-left"
                        }`}
                      >
                        {feature.icon}
                      </div>
                      <h3
                        className={`text-xl lg:text-2xl font-black mb-3 tracking-tight transition-colors uppercase ${
                          feature.side === "left" ? "text-right" : "text-left"
                        }`}
                        style={{
                          color:
                            activeIndex === index
                              ? feature.accent
                              : "var(--contrast-color)",
                        }}
                      >
                        {feature.title}
                      </h3>
                      <p
                        className={`text-[var(--components-main-color)] leading-relaxed text-sm lg:text-base ${
                          feature.side === "left" ? "text-right" : "text-left"
                        }`}
                      >
                        {feature.description}
                      </p>
                      <div
                        className={`mt-4 text-xs tracking-widest ${
                          feature.side === "left" ? "text-right" : "text-left"
                        }`}
                        style={{ color: feature.accent }}
                      >
                        [ {String(index + 1).padStart(2, "0")} ]
                      </div>
                    </div>

                    {/* Image below */}
                    <div className="w-3/4 mt-6 h-0">
                      <div className="flex justify-center mb-4 relative h-16">
                        <div className="absolute w-1 h-full bg-[var(--secondary-text)] opacity-30"></div>
                        <div
                          className="absolute w-1 transition-all duration-100 ease-out"
                          style={{
                            backgroundColor: feature.accent,
                            boxShadow: `0 0 10px ${feature.accent}`,
                            height: `${fillPercent}%`,
                            top: 0,
                          }}
                        ></div>
                      </div>
                      <div
                        className={`relative overflow-hidden transition-all duration-300 ${
                          activeIndex === index ? "scale-105" : ""
                        }`}
                        style={{
                          border: `3px solid ${feature.accent}`,
                          boxShadow:
                            activeIndex === index
                              ? `8px 8px 0px ${feature.accent}`
                              : "4px 4px 0px var(--primary-border-color)",
                        }}
                      >
                        <div
                          className="absolute inset-0 pointer-events-none z-10"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 4px)",
                          }}
                        ></div>
                        <div
                          className="w-full h-64 bg-[var(--secondary-bg)]"
                          style={{
                            backgroundImage: `url(${feature.imageUrl})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }}
                        />
                        <div
                          className="absolute top-2 left-2 w-2 h-2"
                          style={{ backgroundColor: feature.accent }}
                        ></div>
                        <div
                          className="absolute top-2 right-2 w-2 h-2"
                          style={{ backgroundColor: feature.accent }}
                        ></div>
                        <div
                          className="absolute bottom-2 left-2 w-2 h-2"
                          style={{ backgroundColor: feature.accent }}
                        ></div>
                        <div
                          className="absolute bottom-2 right-2 w-2 h-2"
                          style={{ backgroundColor: feature.accent }}
                        ></div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Mobile Layout */}
                <div className="lg:hidden w-full px-8">
                  <div
                    className={`group bg-[var(--component-bg)] p-5 relative transition-all duration-300 font-mono`}
                    style={{
                      border: `2px solid ${
                        activeIndex === index
                          ? feature.accent
                          : "var(--primary-border-color)"
                      }`,
                      boxShadow:
                        activeIndex === index
                          ? `6px 6px 0px ${feature.accent}`
                          : "3px 3px 0px var(--primary-border-color)",
                    }}
                  >
                    <div
                      className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2"
                      style={{ borderColor: feature.accent }}
                    ></div>
                    <div
                      className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2"
                      style={{ borderColor: feature.accent }}
                    ></div>
                    <div
                      className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2"
                      style={{ borderColor: feature.accent }}
                    ></div>
                    <div
                      className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2"
                      style={{ borderColor: feature.accent }}
                    ></div>

                    <div className="text-3xl mb-3">{feature.icon}</div>
                    <h3
                      className={`text-lg font-black mb-2 tracking-tight transition-colors uppercase`}
                      style={{
                        color:
                          activeIndex === index
                            ? feature.accent
                            : "var(--contrast-color)",
                      }}
                    >
                      {feature.title}
                    </h3>
                    <p className="text-[var(--components-main-color)] text-sm leading-relaxed">
                      {feature.description}
                    </p>
                    <div
                      className="mt-3 text-xs tracking-widest"
                      style={{ color: feature.accent }}
                    >
                      [ {String(index + 1).padStart(2, "0")} ]
                    </div>
                  </div>

                  {feature.hasImage && (
                    <div className="mt-2">
                      <div className="flex flex-col items-center w-full">
                        <div className="flex justify-center mb-1 relative h-12">
                          <div className="absolute w-1 h-full bg-[var(--secondary-text)] opacity-30"></div>
                          <div
                            className="absolute w-1 transition-all duration-100 ease-out"
                            style={{
                              backgroundColor: feature.accent,
                              boxShadow: `0 0 8px ${feature.accent}`,
                              height: `100%`,
                              top: 0,
                            }}
                          ></div>
                        </div>
                        <div
                          className={`relative overflow-hidden transition-all duration-300 w-3/4`}
                          style={{
                            border: `2px solid ${feature.accent}`,
                            boxShadow:
                              activeIndex === index
                                ? `6px 6px 0px ${feature.accent}`
                                : "3px 3px 0px var(--primary-border-color)",
                          }}
                        >
                          <div
                            className="absolute inset-0 pointer-events-none z-10"
                            style={{
                              backgroundImage:
                                "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 4px)",
                            }}
                          ></div>
                          <div
                            className="w-full h-48 bg-[var(--secondary-bg)]"
                            style={{
                              backgroundImage: `url(${feature.imageUrl})`,
                              backgroundSize: "cover",
                              backgroundPosition: "center",
                            }}
                          />
                          <div
                            className="absolute top-1.5 left-1.5 w-1.5 h-1.5"
                            style={{ backgroundColor: feature.accent }}
                          ></div>
                          <div
                            className="absolute top-1.5 right-1.5 w-1.5 h-1.5"
                            style={{ backgroundColor: feature.accent }}
                          ></div>
                          <div
                            className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5"
                            style={{ backgroundColor: feature.accent }}
                          ></div>
                          <div
                            className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5"
                            style={{ backgroundColor: feature.accent }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Dot on timeline - Desktop */}
                <div
                  ref={(el) => (dotRefs.current[index] = el)}
                  className={`hidden lg:block absolute left-1/2 -ml-3 w-6 h-6 bg-gradient-to-br border-4 z-10 transition-all duration-300`}
                  style={{
                    backgroundColor:
                      activeIndex === index
                        ? feature.accent
                        : "var(--primary-bg)",
                    borderColor:
                      activeIndex === index
                        ? "var(--primary-bg)"
                        : "var(--contrast-color)",
                    transform:
                      activeIndex === index
                        ? "scale(1.5) rotate(45deg)"
                        : "rotate(45deg)",
                    boxShadow:
                      activeIndex === index
                        ? `0 0 15px ${feature.accent}`
                        : "none",
                  }}
                ></div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <RetroButton />
    </div>
  );
}
