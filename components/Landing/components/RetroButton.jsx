import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function RetroButton() {
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [dots, setDots] = useState("");

  // Animated dots effect
  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setDots((prev) => {
          if (prev === "...") return "";
          return prev + ".";
        });
      }, 300);
      return () => clearInterval(interval);
    } else {
      setDots("");
    }
  }, [isLoading]);

  const handleClick = () => {
    if (!scriptLoaded) {
      setIsLoading(true);
      console.log("Loading game script...");

      // Add viewport meta tag if it doesn't exist
      let viewportMeta = document.querySelector('meta[name="viewport"]');
      if (!viewportMeta) {
        viewportMeta = document.createElement("meta");
        viewportMeta.name = "viewport";
        viewportMeta.content =
          "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no";
        document.head.appendChild(viewportMeta);
      }

      const script = document.createElement("script");
      script.src =
        "http://localhost:3000/api/embed/6bab3d0e-1c62-4ada-b136-1ee56734da65";

      script.onload = () => {
        console.log("Script loaded successfully");
        setTimeout(() => {
          const overlay = document.getElementById("escape-game-overlay");
          const container = document.getElementById("escape-game-container");

          if (container && overlay) {
            console.log("Game elements found, showing game...");
            overlay.classList.remove("hidden");
            overlay.style.display = "block";

            container.style.display = "flex";
            container.style.opacity = "1";
            container.style.pointerEvents = "auto";
            container.style.visibility = "visible";

            // Force reflow
            container.offsetHeight;
          } else {
            console.error("Game elements not found after script load");
          }

          setTimeout(() => {
            setIsLoading(false);
          }, 2500);
        }, 100);
      };

      script.onerror = (error) => {
        console.error("Script loading failed:", error);
        setIsLoading(false);
      };

      document.body.appendChild(script);
      setScriptLoaded(true);
    } else {
      console.log("Using existing game instance");
      const overlay = document.getElementById("escape-game-overlay");
      const container = document.getElementById("escape-game-container");

      if (container && overlay) {
        overlay.classList.remove("hidden");
        overlay.style.display = "block";
        container.style.display = "flex";
        container.style.pointerEvents = "auto";
      } else {
        console.error("Game elements not found for existing instance");
      }
    }
  };

  return (
    <div className="flex items-center justify-center bg-[var(--primary-bg)] mt-16">
      <div className="flex flex-col items-center gap-8">
        {/* Arrow and Text */}
        <div className="relative right-37 max-sm:!right-34 flex flex-col items-center -mb-4 max-sm:!-mb-2">
          <p className="w-max text-[var(--contrast-color)] font-bold text-xl min-[1700px]:!text-2xl max-sm:pl-42 mb-2 max-sm:!mb-3 rotate-352 max-sm:!rotate-358">
            Try It Yourself ✨
          </p>
          <svg
            className="w-16 opacity-80 relative top-4 left-5 rotate-220 max-sm:!rotate-240 filter-[var(--checkmark-filter)]"
            style={{ fill: "var(--contrast-color)" }}
            viewBox="0 0 219 41"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_3_248)">
              <path d="M21.489 29.4305C36.9333 31.3498 51.3198 33.0559 65.7063 34.9753C66.7641 35.1885 67.6104 36.4681 69.9376 38.3875C63.1675 39.2406 57.8783 40.3069 52.5892 40.5201C38.6259 40.9467 24.8741 40.9467 10.9107 40.9467C9.21821 40.9467 7.5257 41.1599 5.83317 40.7334C0.332466 39.6671 -1.57164 36.0416 1.39028 31.1365C2.87124 28.7906 4.56377 26.658 6.46786 24.7386C13.6611 17.4876 21.0659 10.4499 28.4707 3.41224C29.7401 2.13265 31.6442 1.49285 34.183 0C34.6061 10.8765 23.8162 13.8622 21.489 22.3927C23.3931 21.9662 25.0856 21.7529 26.5666 21.3264C83.6894 5.54486 140.601 7.25099 197.3 22.606C203.224 24.0988 208.936 26.4447 214.649 28.5773C217.61 29.6437 220.149 31.9896 218.457 35.6151C216.976 39.2406 214.014 39.2406 210.629 37.7477C172.759 20.6866 132.561 18.7672 91.9404 19.407C70.7838 19.6203 50.0504 21.9662 29.5285 26.8713C26.9897 27.5111 24.4509 28.3641 21.489 29.4305Z"></path>
            </g>
            <defs>
              <clipPath id="clip0_3_248">
                <rect width="219" height="41"></rect>
              </clipPath>
            </defs>
          </svg>
        </div>

        {/* Retro Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <button
            id="retro"
            className="group relative px-8 py-4 -mt-6 bg-[var(--secondary-bg)] text-[var(--contrast-color)] font-bold text-xl min-[1700px]:!text-2xl uppercase tracking-wider border-4 border-[var(--contrast-color)] overflow-hidden transition-all duration-300 hover:bg-[var(--contrast-color)] hover:text-[var(--primary-bg)] hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            style={{
              boxShadow: "4px 4px 0px var(--contrast-color)",
            }}
            onClick={handleClick}
            disabled={isLoading}
          >
            {/* Diagonal stripe fill animation */}
            <div className="absolute inset-0 bg-[var(--contrast-color)] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out skew-x-12" />

            {/* Grid pattern overlay */}
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, var(--contrast-color) 0px, var(--contrast-color) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, var(--contrast-color) 0px, var(--contrast-color) 1px, transparent 1px, transparent 4px)",
              }}
            />

            <span className="relative z-10 inline-flex items-center gap-2">
              {!isLoading && <span className="text-xl">▶</span>}
              {isLoading ? (
                <span className="inline-block min-w-[100px] text-left">
                  Loading{dots}
                </span>
              ) : (
                "Demo"
              )}
            </span>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
