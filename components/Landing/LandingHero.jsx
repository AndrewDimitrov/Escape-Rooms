"use client";

import React, { useEffect, useState, useRef } from "react";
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
    const initTimer = setTimeout(() => {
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
      // Cubes parameters - responsive count based on screen width
      const cubes = [];
      let numCubes;
      if (canvas.width < 600) {
        numCubes = 3;
      } else if (canvas.width >= 1920) {
        numCubes = 4;
      } else {
        // Interpolate between 2 and 5 for screen sizes between 600px and 1920px
        numCubes = Math.round(2 + ((canvas.width - 600) / (1920 - 600)) * 3);
      }

      let lastShapeType = null; // Add this variable outside your loop

      for (let i = 0; i < numCubes; i++) {
        // Calculate unique size for each element

        const shapes = ["cube", "key", "lock", "puzzle"];
        let availableShapes = shapes;

        // If there was a previous shape, filter it out
        if (lastShapeType !== null) {
          availableShapes = shapes.filter((shape) => shape !== lastShapeType);
        }

        const shapeType =
          availableShapes[Math.floor(Math.random() * availableShapes.length)];
        lastShapeType = shapeType;

        setTimeout(() => {
          // Position cubes more towards the sides to avoid center
          let size;
          let randomFactor = 0.5 + Math.random() * (0.7 - 0.5);

          if (canvas.width < 600) {
            size = randomFactor * (canvas.width / 10) + canvas.width / 20;
            size = Math.max(size, 60);
          } else if (canvas.width <= 1024) {
            size = randomFactor * (canvas.width / 20) + canvas.width / 40;
          } else {
            size = randomFactor * (canvas.width / 30) + canvas.width / 60;
            size = Math.max(size, 25);
          }

          const centerZone = 0.3; // 30% of width in center to avoid
          const isLeftSide = Math.random() < 0.5;
          let xPos;

          if (isLeftSide) {
            // Left side (0 to 35% of width)
            xPos = Math.random() * canvas.width * (0.5 - centerZone / 2);
          } else {
            // Right side (65% to 100% of width)
            xPos =
              canvas.width * (0.5 + centerZone / 2) +
              Math.random() * canvas.width * (0.5 - centerZone / 2);
          }

          // Horizontal speed pushes away from center, not towards it
          const speedXDirection = isLeftSide ? -1 : 1;
          const speedX = speedXDirection * (Math.random() * 0.3);

          cubes.push({
            x: xPos,
            y: Math.random() * canvas.height - canvas.height,
            size: size,
            speedY: Math.random() * 0.3 + 0.6,
            speedX: speedX,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed:
              (Math.random() * 0.003 + 0.004) * (Math.random() < 0.5 ? -1 : 1),
            opacity: Math.random() * 0.15 + 0.3,
            type: shapeType,
            isLeftSide: isLeftSide, // Track which side this cube belongs to
          });
        }, i * 1000);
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
            ctx.arc(
              -s * 0.3 * keyScale,
              0,
              s * 0.25 * keyScale,
              0,
              Math.PI * 2,
            );
            ctx.stroke();

            // Inner circle of key head
            ctx.beginPath();
            ctx.arc(
              -s * 0.3 * keyScale,
              0,
              s * 0.12 * keyScale,
              0,
              Math.PI * 2,
            );
            ctx.stroke();

            // Key shaft
            ctx.strokeRect(
              -s * 0.05 * keyScale,
              -s * 0.06 * keyScale,
              s * 0.75 * keyScale,
              s * 0.12 * keyScale,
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
              false,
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
              s * 0.6 * lockScale,
            );

            // Keyhole
            ctx.beginPath();
            ctx.arc(
              0,
              s * 0.25 * lockScale,
              s * 0.1 * lockScale,
              0,
              Math.PI * 2,
            );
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
              true,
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
            distanceFromVanishing / (canvas.height - vanishingPointY),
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
        for (let i = -numVerticalLines / 2; i <= numVerticalLines / 2; i++) {
          // Skip the center line at i=0 if you want an even number of lines
          if (i === 0) continue;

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
              distanceFromVanishing / (canvas.height - vanishingPointY),
            );
            const xOffset = -i * gridSpacing * 3 * scale;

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
    }, 0); // In case of wait

    return () => clearTimeout(initTimer);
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
        className="text-[2rem] min-[390px]:text-[2.4rem] min-[430px]:text-5xl sm:text-5xl md:text-6xl lg:text-7xl min-[1700px]:!text-8xl font-bold text-center mt-[calc(65px+6%)] sm:mt-[6%] md:mt-[8%] lg:mt-[10%] xl:mt-[6%] mb-4 md:mb-6 lg:mb-10 min-[1700px]:mb-8 leading-snug md:leading-tight px-4 sm:px-6 lg:px-8 min-[1700px]:px-12"
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0, ease: "easeOut" }}
      >
        <span className="text-[var(--contrast-color)]">
          <span className="inline sm:inline-block">Turn Your Website</span>{" "}
          <span className="inline sm:inline-block">Visitors into</span>
        </span>
        <br />
        <span className="inline-block relative -rotate-[0.8deg] bg-[var(--landingHeroComponent)] px-2">
          <span className="relative z-10 text-[var(--primary-bg)]">
            Escape Room Players
          </span>
          <span className="bottom-0 absolute h-4 min-[1700px]:h-6 min-[1700px]:-bottom-0.5 -inset-x-2"></span>
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        className="text-lg md:text-xl min-[1700px]:!text-3xl text-[var(--components-main-color)] text-center max-w-3xl min-[1700px]:max-w-4xl mb-10 min-[1700px]:mb-12 leading-relaxed px-4 min-[1700px]:px-6"
        initial={{ opacity: 1, y: 0 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
      >
        Increase Your Bookings by Transforming Curiosity into Customers.
      </motion.p>

      <div className="flex flex-wrap max-lg:flex-col-reverse max-lg:items-center gap-3 min-[1700px]:gap-4 justify-center">
        {/* Try It Button - Bold geometric style */}
        <motion.div
          className="flex flex-wrap max-lg:flex-col-reverse max-lg:items-center gap-3 min-[1700px]:gap-4 justify-center"
          initial={{ opacity: 1, y: 0 }}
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
            <span className="relative z-10 inline-flex items-center gap-2 group-hover:text-[var(--primary-bg)] transition-colors duration-350">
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
  const [shouldShowCanvas, setShouldShowCanvas] = useState(false);

  useEffect(() => {
    // Only run on client
    setShouldShowCanvas(window.innerWidth >= 1024);
  }, []);

  return (
    <div
      id="home"
      className="relative w-full min-h-screen overflow-hidden bg-[var(--primary-bg)]"
    >
      {shouldShowCanvas && <AnimatedBackground />}
      <HeroSection />
    </div>
  );
}
