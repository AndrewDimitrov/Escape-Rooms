"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import RetroButton from "./components/RetroButton";

const scrollTo = (targetId) => {
  const element = document.getElementById(targetId);
  if (element) {
    const yOffset = -(window.innerHeight / 2);
    const y =
      element.getBoundingClientRect().top +
      window.scrollY +
      yOffset +
      window.innerHeight / 20;

    window.scrollTo({
      top: y,
      behavior: "smooth",
    });
  }
};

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
      title: "Before the visitor leaves",
      description: (
        <>
          When someone is{" "}
          <strong className="text-[var(--contrast-color)] italic">
            about to leave your website{" "}
          </strong>
          — for example, moving their cursor toward closing the tab or they stop
          interacting,
          <strong className="text-[var(--contrast-color)] italic">
            {" "}
            a short escape game appears to grab their attention
          </strong>
          .
        </>
      ),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-8 h-8"
        >
          <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
          <g
            id="SVGRepo_tracerCarrier"
            strokeLinecap="round"
            strokeLinejoin="round"
          ></g>
          <g id="SVGRepo_iconCarrier">
            <path
              d="M4 21C4 17.134 7.13401 14 11 14M18.5 20.2361C17.9692 20.7111 17.2684 21 16.5 21C14.8431 21 13.5 19.6569 13.5 18C13.5 16.3431 14.8431 15 16.5 15C17.8062 15 18.9175 15.8348 19.3293 17M20 14.5V17.5H17M15 7C15 9.20914 13.2091 11 11 11C8.79086 11 7 9.20914 7 7C7 4.79086 8.79086 3 11 3C13.2091 3 15 4.79086 15 7Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></path>
          </g>
        </svg>
      ),

      accent: "var(--contrast-color)",
      hasImage: false,
    },
    {
      side: "right",
      title: "The visitor plays the game",
      demoLink: true,
      description: (
        <>
          <strong className="text-[var(--contrast-color)] italic">
            A quick, simple game
          </strong>{" "}
          that gives them a taste of the escape room experience{" "}
          <strong className="text-[var(--contrast-color)] italic">
            on your site
          </strong>
          .
        </>
      ),
      icon: (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-8 h-8"
        >
          <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
          <g
            id="SVGRepo_tracerCarrier"
            strokeLinecap="round"
            strokeLinejoin="round"
          ></g>
          <g id="SVGRepo_iconCarrier">
            <path d="M8 3V0H6V3H8Z" fill="currentColor"></path>
            <path
              d="M0.792893 2.20711L3.29289 4.70711L4.70711 3.29289L2.20711 0.792893L0.792893 2.20711Z"
              fill="currentColor"
            ></path>
            <path
              d="M6 5L5 6.00001L8 15H10L10.7172 12.1314L14.2929 15.7071L15.7071 14.2929L12.1314 10.7172L15 10V8L6 5Z"
              fill="currentColor"
            ></path>
            <path d="M0 6H3V8H0V6Z" fill="currentColor"></path>
          </g>
        </svg>
      ),
      accent: "var(--contrast-color)",
      hasImage: false,
    },
    {
      side: "left",
      title: "Completing the game unlocks a reward",
      description: (
        <>
          <strong className="text-[var(--contrast-color)] italic">
            After finishing the game
          </strong>
          , they receive a{" "}
          <strong className="text-[var(--contrast-color)] italic">
            discount code
          </strong>{" "}
          for their next booking. This makes them
          <strong className="text-[var(--contrast-color)] italic">
            {" "}
            more likely to book with your escape rooms
          </strong>
          .
        </>
      ),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-8 h-8"
        >
          <g id="SVGRepo_bgCarrier" strokeWidth="0"></g>
          <g
            id="SVGRepo_tracerCarrier"
            strokeLinecap="round"
            strokeLinejoin="round"
          ></g>
          <g id="SVGRepo_iconCarrier">
            <path
              d="M12 7V20M12 7H8.46429C7.94332 7 7.4437 6.78929 7.07533 6.41421C6.70695 6.03914 6.5 5.53043 6.5 5C6.5 4.46957 6.70695 3.96086 7.07533 3.58579C7.4437 3.21071 7.94332 3 8.46429 3C11.2143 3 12 7 12 7ZM12 7H15.5357C16.0567 7 16.5563 6.78929 16.9247 6.41421C17.293 6.03914 17.5 5.53043 17.5 5C17.5 4.46957 17.293 3.96086 16.9247 3.58579C16.5563 3.21071 16.0567 3 15.5357 3C12.7857 3 12 7 12 7ZM5 12H19V17.8C19 18.9201 19 19.4802 18.782 19.908C18.5903 20.2843 18.2843 20.5903 17.908 20.782C17.4802 21 16.9201 21 15.8 21H8.2C7.07989 21 6.51984 21 6.09202 20.782C5.71569 20.5903 5.40973 20.2843 5.21799 19.908C5 19.4802 5 18.9201 5 17.8V12ZM4.6 12H19.4C19.9601 12 20.2401 12 20.454 11.891C20.6422 11.7951 20.7951 11.6422 20.891 11.454C21 11.2401 21 10.9601 21 10.4V8.6C21 8.03995 21 7.75992 20.891 7.54601C20.7951 7.35785 20.6422 7.20487 20.454 7.10899C20.2401 7 19.9601 7 19.4 7H4.6C4.03995 7 3.75992 7 3.54601 7.10899C3.35785 7.20487 3.20487 7.35785 3.10899 7.54601C3 7.75992 3 8.03995 3 8.6V10.4C3 10.9601 3 11.2401 3.10899 11.454C3.20487 11.6422 3.35785 11.7951 3.54601 11.891C3.75992 12 4.03995 12 4.6 12Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            ></path>
          </g>
        </svg>
      ),
      accent: "var(--contrast-color)",
      hasImage: false,
    },
    {
      side: "right",
      title: "Targeting the Right Audience",
      description: (
        <>
          The game only appears to{" "}
          <strong className="text-[var(--contrast-color)] italic">
            the type of visitors you have set
          </strong>
          , meaning it doesn't have to be shown to those coming from booking
          platforms(e.g. Morty) or your social medias, as they’ve already shown
          intrest in your experience.
        </>
      ),
      icon: (
        <svg
          fill="currentColor"
          viewBox="0 0 415.881 415.881"
          xmlns="http://www.w3.org/2000/svg"
          className="w-8 h-8"
        >
          <g>
            <path d="M179.641,189.565c2.455,0,4.869,0.193,7.223,0.561l36.999-36.998c-13.193-7.048-28.249-11.051-44.221-11.051 c-51.92,0-94.162,42.241-94.162,94.162c0,51.921,42.242,94.162,94.162,94.162s94.161-42.241,94.161-94.162 c0-15.973-4.002-31.027-11.051-44.22l-36.997,36.999c0.367,2.354,0.56,4.766,0.56,7.222c0,25.736-20.937,46.674-46.672,46.674 c-25.736,0-46.674-20.938-46.674-46.674S153.905,189.565,179.641,189.565z"></path>
            <path d="M290.454,164.316c13.488,20.712,21.338,45.417,21.338,71.922c0,72.87-59.281,132.153-132.15,132.153 c-72.869,0-132.153-59.283-132.153-132.152s59.283-132.153,132.152-132.153c26.508,0,51.211,7.851,71.924,21.34l34.104-34.104 c-29.738-21.817-66.402-34.724-106.027-34.724c-99.055,0-179.641,80.587-179.641,179.641c0,99.054,80.586,179.642,179.641,179.642 c99.054,0,179.638-80.588,179.638-179.642c0-39.626-12.904-76.29-34.721-106.026L290.454,164.316z"></path>
            <path d="M415.415,56.64c-1.119-3.539-4.119-6.157-7.775-6.793l-35.449-6.157l-6.156-35.45c-0.637-3.656-3.256-6.655-6.793-7.774 c-3.537-1.122-7.402-0.178-10.027,2.447l-27.412,27.411c-1.863,1.864-2.91,4.393-2.912,7.029l0.002,40.896l-148.1,148.096 c-5.176,5.177-5.176,13.566,0,18.743c5.178,5.175,13.568,5.177,18.744,0L337.632,96.991h40.896c2.635,0,5.164-1.047,7.027-2.911 l27.412-27.413C415.593,64.044,416.536,60.177,415.415,56.64z"></path>
          </g>
        </svg>
      ),
      accent: "var(--contrast-color)",
      hasImage: false,
    },
    {
      side: "left",
      title: "Tracking Users Experience",
      description: (
        <>
          A{" "}
          <strong className="text-[var(--contrast-color)] italic">
            custom dashboard lets you track{" "}
          </strong>
          metrics such as views, plays, and engagement, helping you see{" "}
          <strong className="text-[var(--contrast-color)] italic">
            how many visitors turn into players
          </strong>
          .
        </>
      ),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          xmlns="http://www.w3.org/2000/svg"
          className="w-8 h-8"
        >
          <path d="M4.02 5.97C2.75 7.65 2 9.74 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2" />
          <path d="M5 12C5 15.87 8.13 19 12 19C15.87 19 19 15.87 19 12C19 8.13 15.87 5 12 5" />
          <path d="M12 16C14.21 16 16 14.21 16 12C16 9.79 14.21 8 12 8" />
        </svg>
      ),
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
            How Does It Work
          </h2>
          <p className="text-[var(--secondary-text)] mt-5 text-base md:text-lg min-[1700px]:!text-xl max-w-2xl min-[1700px]:max-w-4xl mx-auto font-mono">
            [ A Fun, Interactive Game That Drives Action and Boosts Bookings ]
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

                      <div
                        className={`flex items-center gap-3 mb-3 ${
                          feature.side === "left" ? "flex-row-reverse" : ""
                        }`}
                      >
                        <div className="w-8 h-8 flex-shrink-0">
                          {feature.icon}
                        </div>
                        <h3
                          className={`text-xl lg:text-2xl min-[1700px]:!text-[28px] font-black tracking-tight transition-colors uppercase`}
                          style={{
                            color:
                              activeIndex === index
                                ? feature.accent
                                : "var(--contrast-color)",
                          }}
                        >
                          {feature.title}
                        </h3>
                      </div>
                      <p className="text-[var(--components-main-color)] leading-relaxed text-sm lg:text-base min-[1700px]:!text-lg">
                        {feature.description}
                        {feature.demoLink && (
                          <>
                            <br />
                            <span
                              onClick={() => scrollTo("retro")}
                              className="text-[var(--contrast-color)] underline hover:no-underline font-semibold cursor-pointer"
                            >
                              [Try the Demo]
                            </span>
                          </>
                        )}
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
                  <motion.div
                    className={`group bg-[var(--component-bg)] p-5 relative font-mono`}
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
                    initial={{
                      opacity: 0,
                      x: feature.side === "left" ? -25 : 25,
                    }}
                    whileInView={{
                      opacity: 1,
                      x: 0,
                    }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={{ duration: 0.5 }}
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
                  </motion.div>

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
