"use client";

import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useSmoothScroll } from "./components/ScrollContext";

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

const AnimatedBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Get CSS variables
    const getColor = (varName) => {
      return getComputedStyle(document.documentElement)
        .getPropertyValue(varName)
        .trim();
    };

    // Retro grid parameters
    const gridSpacing = 50;
    let offset = 0;

    // Cubes parameters
    const cubes = [];
    const numCubes = 6;
    let size;
    if (canvas.width < 600) {
      size = Math.random() * (canvas.width / 10) + canvas.width / 20;
    } else {
      size = Math.random() * (canvas.width / 30) + canvas.width / 60;
    }

    // Initialize cubes and other shapes
    for (let i = 0; i < numCubes; i++) {
      const shapeType = ["cube", "key", "lock", "puzzle"][
        Math.floor(Math.random() * 4)
      ];

      cubes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height - canvas.height,
        size: size,
        speedY: Math.random() * 1 + 0.5,
        speedX: (Math.random() - 0.5) * 0.5,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02,
        opacity: Math.random() * 0.15 + 0.3,
        type: shapeType,
      });
    }

    const draw = () => {
      const primaryBg = getColor("--primary-bg");
      const secondaryBg = getColor("--secondary-bg-hero");

      // Clear canvas with gradient based on theme
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, primaryBg);
      gradient.addColorStop(0.5, secondaryBg);
      gradient.addColorStop(1, primaryBg);
      ctx.fillStyle = gradient;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw and update cubes
      cubes.forEach((cube) => {
        ctx.save();
        ctx.translate(cube.x, cube.y);
        ctx.rotate(cube.rotation);

        const s = cube.size;
        ctx.strokeStyle = `rgba(150, 150, 150, ${cube.opacity})`;
        ctx.lineWidth = 2;

        if (cube.type === "cube") {
          // Draw cube with wireframe style
          // Front face
          ctx.strokeRect(-s / 2, -s / 2, s, s);

          // 3D effect lines
          const offset3d = s * 0.3;
          ctx.beginPath();
          ctx.moveTo(-s / 2, -s / 2);
          ctx.lineTo(-s / 2 + offset3d, -s / 2 - offset3d);
          ctx.lineTo(s / 2 + offset3d, -s / 2 - offset3d);
          ctx.lineTo(s / 2, -s / 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(s / 2, -s / 2);
          ctx.lineTo(s / 2 + offset3d, -s / 2 - offset3d);
          ctx.lineTo(s / 2 + offset3d, s / 2 - offset3d);
          ctx.lineTo(s / 2, s / 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(-s / 2, -s / 2);
          ctx.lineTo(-s / 2 + offset3d, -s / 2 - offset3d);
          ctx.stroke();
        } else if (cube.type === "key") {
          // Draw key (bigger)
          const keyScale = 1.3;
          // Key head (circular)
          ctx.beginPath();
          ctx.arc(-s * 0.3 * keyScale, 0, s * 0.25 * keyScale, 0, Math.PI * 2);
          ctx.stroke();

          // Inner circle of key head
          ctx.beginPath();
          ctx.arc(-s * 0.3 * keyScale, 0, s * 0.12 * keyScale, 0, Math.PI * 2);
          ctx.stroke();

          // Key shaft
          ctx.strokeRect(
            -s * 0.05 * keyScale,
            -s * 0.06 * keyScale,
            s * 0.75 * keyScale,
            s * 0.12 * keyScale
          );

          // Key teeth
          ctx.beginPath();
          ctx.moveTo(s * 0.7 * keyScale, 0);
          ctx.lineTo(s * 0.7 * keyScale, s * 0.2 * keyScale);
          ctx.lineTo(s * 0.58 * keyScale, s * 0.2 * keyScale);
          ctx.lineTo(s * 0.58 * keyScale, s * 0.06 * keyScale);
          ctx.lineTo(s * 0.46 * keyScale, s * 0.06 * keyScale);
          ctx.lineTo(s * 0.46 * keyScale, s * 0.2 * keyScale);
          ctx.lineTo(s * 0.34 * keyScale, s * 0.2 * keyScale);
          ctx.lineTo(s * 0.34 * keyScale, s * 0.06 * keyScale);
          ctx.stroke();
        } else if (cube.type === "lock") {
          // Draw lock (bigger)
          const lockScale = 1.2;
          // Shackle (top curved part)
          ctx.beginPath();
          ctx.arc(
            0,
            -s * 0.2 * lockScale,
            s * 0.3 * lockScale,
            Math.PI,
            0,
            false
          );
          ctx.stroke();

          // Shackle sides
          ctx.beginPath();
          ctx.moveTo(-s * 0.3 * lockScale, -s * 0.2 * lockScale);
          ctx.lineTo(-s * 0.3 * lockScale, s * 0.05 * lockScale);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(s * 0.3 * lockScale, -s * 0.2 * lockScale);
          ctx.lineTo(s * 0.3 * lockScale, s * 0.05 * lockScale);
          ctx.stroke();

          // Lock body
          ctx.strokeRect(
            -s * 0.4 * lockScale,
            s * 0.05 * lockScale,
            s * 0.8 * lockScale,
            s * 0.6 * lockScale
          );

          // Keyhole
          ctx.beginPath();
          ctx.arc(0, s * 0.25 * lockScale, s * 0.1 * lockScale, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(0, s * 0.38 * lockScale);
          ctx.lineTo(-s * 0.06 * lockScale, s * 0.55 * lockScale);
          ctx.lineTo(s * 0.06 * lockScale, s * 0.55 * lockScale);
          ctx.closePath();
          ctx.stroke();
        } else if (cube.type === "puzzle") {
          // Draw puzzle piece
          const pieceSize = s * 0.8;
          const knobRadius = pieceSize / 5;

          ctx.beginPath();
          // Start at top-left
          ctx.moveTo(-pieceSize / 2, -pieceSize / 2);

          // Top edge with knob sticking out
          ctx.lineTo(-knobRadius, -pieceSize / 2);
          ctx.arc(0, -pieceSize / 2, knobRadius, Math.PI, 0, false);
          ctx.lineTo(pieceSize / 2, -pieceSize / 2);

          // Right edge with socket (indent)
          ctx.lineTo(pieceSize / 2, -knobRadius);
          ctx.arc(
            pieceSize / 2,
            0,
            knobRadius,
            -Math.PI / 2,
            Math.PI / 2,
            true
          );
          ctx.lineTo(pieceSize / 2, pieceSize / 2);

          // Bottom edge - straight
          ctx.lineTo(-pieceSize / 2, pieceSize / 2);

          // Left edge - straight back to start
          ctx.lineTo(-pieceSize / 2, -pieceSize / 2);

          ctx.stroke();
        }

        ctx.restore();

        // Update position
        cube.y += cube.speedY;
        cube.x += cube.speedX;
        cube.rotation += cube.rotationSpeed;

        // Reset if off screen
        if (cube.y > canvas.height + cube.size) {
          cube.y = -cube.size;
          cube.x = Math.random() * canvas.width;
        }
        if (cube.x < -cube.size) {
          cube.x = canvas.width + cube.size;
        }
        if (cube.x > canvas.width + cube.size) {
          cube.x = -cube.size;
        }
      });

      // Draw moving grid - vanishing point at top, expanding downward
      ctx.strokeStyle = "#C8C8C84D";
      ctx.lineWidth = 1;

      const vanishingPointY = -1000; // Above the screen
      const vanishingPointX = canvas.width / 2;
      const startY = 0;
      const numHorizontalLines = 20;

      // Horizontal lines (perspective expanding downward)
      for (let i = 0; i < numHorizontalLines + 5; i++) {
        const progress = i / numHorizontalLines;
        const y =
          startY +
          progress * canvas.height * 1.2 +
          (offset % ((canvas.height * 1.2) / numHorizontalLines));

        if (y < -100 || y > canvas.height + 100) continue;

        if (y < 0 || y > canvas.height + 100) continue;

        // Calculate perspective scale (lines get wider as they go down)
        const distanceFromVanishing = y - vanishingPointY;
        const scale = Math.min(
          2,
          distanceFromVanishing / (canvas.height - vanishingPointY)
        );
        const lineWidth = canvas.width * scale;

        const x1 = vanishingPointX - lineWidth / 2;
        const x2 = vanishingPointX + lineWidth / 2;

        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
      }

      // Vertical lines diverging from vanishing point
      const numVerticalLines = 15;
      for (let i = -numVerticalLines / 2; i < numVerticalLines / 2; i++) {
        ctx.globalAlpha = 1;
        ctx.beginPath();

        // Start from vanishing point at top
        ctx.moveTo(vanishingPointX, vanishingPointY);

        for (let j = 0; j < numHorizontalLines + 5; j++) {
          const progress = j / numHorizontalLines;
          const y =
            startY +
            progress * canvas.height * 1.2 +
            (offset % ((canvas.height * 1.2) / numHorizontalLines));

          if (y < -100) continue;
          if (y > canvas.height + 100) break;

          const distanceFromVanishing = y - vanishingPointY;
          const scale = Math.min(
            2,
            distanceFromVanishing / (canvas.height - vanishingPointY)
          );
          const xOffset = i * gridSpacing * 3 * scale;

          ctx.lineTo(vanishingPointX + xOffset, y);
        }
        ctx.stroke();
      }

      // Move grid upward
      offset += 0.5;

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute top-0 left-0 w-full h-full"
      style={{ zIndex: 0 }}
    />
  );
};

const HeroSection = () => {
  const scrollHook = useSmoothScroll();
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 min-[1700px]:px-6 relative"
      style={{ zIndex: 1 }}
    >
      {/* Main Heading */}
      <motion.h1
        className="text-5xl md:text-6xl lg:text-7xl min-[1700px]:!text-8xl font-bold text-center mt-[6%] mb-4 min-[1700px]:mb-6 leading-tight px-4 min-[1700px]:px-6"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        <span className="text-[var(--contrast-color)]">
          Retro-inspired UI Template to feel
        </span>
        <br />
        <span
          className="text-[var(--contrast-color)] underline decoration-4 min-[1700px]:decoration-[6px] decoration-green-400"
          style={{ textDecorationSkipInk: "none" }}
        >
          Nostalgia
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        className="text-lg md:text-xl min-[1700px]:!text-3xl text-[var(--components-main-color)] text-center max-w-3xl min-[1700px]:max-w-4xl mb-10 min-[1700px]:mb-12 leading-relaxed px-4 min-[1700px]:px-6"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: "easeOut" }}
      >
        Step into a world of retro, where simplicity and nostalgia blend to
        create a timeless experience.
      </motion.p>

      <div className="flex flex-wrap max-lg:flex-col-reverse max-lg:items-center gap-3 min-[1700px]:gap-4 justify-center">
        {/* Try It Button - Bold geometric style */}
        <motion.div
          className="flex flex-wrap max-lg:flex-col-reverse max-lg:items-center gap-3 min-[1700px]:gap-4 justify-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          {/* Try It Button */}
          <button
            onClick={() => scrollTo("retro")}
            className="group relative px-6 py-3 min-[1700px]:px-8 min-[1700px]:py-4 min-[1700px]:text-xl 
               bg-[var(--contrast-color)] text-[var(--primary-bg)] font-bold uppercase tracking-wide 
               border-3 border-[var(--contrast-color)] overflow-hidden 
               hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
            style={{
              clipPath:
                "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)",
              boxShadow: "5px 5px 0px var(--contrast-color)",
            }}
          >
            <div className="absolute inset-0 bg-[var(--primary-bg)] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out pointer-events-none" />
            <span className="relative z-10 inline-flex items-center gap-2.5 group-hover:text-[var(--contrast-color)] transition-colors duration-500">
              <span className="text-2xl mb-0.5 font-black leading-none transition-transform duration-300 group-hover:translate-x-2">
                &#10141;
              </span>
              Try It
            </span>
          </button>

          {/* How Does It Work Button */}
          <button
            onClick={() => scrollHook("features")}
            className="group relative px-6 py-3 min-[1700px]:px-8 min-[1700px]:py-4 min-[1700px]:text-xl 
               bg-[var(--primary-bg)] text-[var(--contrast-color)] font-bold uppercase tracking-wide 
               border-3 border-[var(--contrast-color)] overflow-hidden 
               hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer"
          >
            <div className="absolute inset-y-0 left-0 w-1/2 bg-[var(--contrast-color)] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out pointer-events-none" />
            <div className="absolute inset-y-0 right-0 w-1/2 bg-[var(--contrast-color)] transform translate-x-full group-hover:translate-x-0 transition-transform duration-500 ease-out pointer-events-none" />
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(45deg, var(--primary-bg) 0px, var(--primary-bg) 2px, transparent 2px, transparent 8px)",
              }}
            />
            <span className="relative z-10 inline-flex items-center gap-2 group-hover:text-[var(--primary-bg)] transition-colors duration-500">
              <span className="text-base leading-none">?</span>
              How Does It Work ?
            </span>
            <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-[var(--contrast-color)] group-hover:border-[var(--primary-bg)] transition-colors duration-500 pointer-events-none" />
            <div className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-[var(--contrast-color)] group-hover:border-[var(--primary-bg)] transition-colors duration-500 pointer-events-none" />
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default function RetroLandingPage() {
  return (
    <div
      id="home"
      className="relative w-full min-h-screen overflow-hidden bg-[var(--primary-bg)]"
    >
      <AnimatedBackground />
      <HeroSection />
    </div>
  );
}
