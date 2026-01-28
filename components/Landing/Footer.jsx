"use client";

import React from "react";
import { motion } from "framer-motion";
import { useSmoothScroll } from "../Landing/components/ScrollContext";

const fadeUpVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Footer() {
  const scrollTo = useSmoothScroll();

  return (
    <footer className="bg-black text-gray-400 px-8 py-12">
      <div className="max-w-7xl mx-auto">
        {/* Main Footer Content */}
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-4 gap-12 pb-8 border-b border-gray-800"
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.8, staggerChildren: 0.2 }}
        >
          {/* Brand Section */}
          <motion.div variants={fadeUpVariants}>
            <h3 className="text-white text-xl min-[1700px]:!text-2xl font-semibold mb-2 lg:mb-4">
              GoEscapify
            </h3>
            <p className="text-gray-400 min-[1700px]:!text-lg mb-6">
              Increase Your Bookings by Transforming Curiosity into Customers.
            </p>
          </motion.div>

          {/* Trading Section */}
          <motion.div variants={fadeUpVariants}>
            <h4 className="text-white text-lg min-[1700px]:!text-xl font-medium mb-4">
              Navigation
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("home");
                  }}
                  className="hover:text-white min-[1700px]:!text-lg transition-colors cursor-pointer"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("features");
                  }}
                  className="hover:text-white min-[1700px]:!text-lg transition-colors cursor-pointer"
                >
                  Features
                </a>
              </li>
              <li>
                <a
                  href="#pricing"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("pricing");
                  }}
                  className="hover:text-white min-[1700px]:!text-lg transition-colors cursor-pointer"
                >
                  Pricing
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Resources Section */}
          <motion.div variants={fadeUpVariants}>
            <h4 className="text-white text-lg min-[1700px]:!text-xl font-medium mb-4">
              Contact Info
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="mailto:support@goescapify.com"
                  className="hover:text-white min-[1700px]:!text-lg transition-colors"
                >
                  support@goescapify.com
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Legal Section */}
          <motion.div variants={fadeUpVariants}>
            <h4 className="text-white text-lg min-[1700px]:!text-xl font-medium mb-4">
              Legal
            </h4>
            <ul className="space-y-3">
              <li>
                <a
                  href="/privacy-policy"
                  className="hover:text-white min-[1700px]:!text-lg transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/tos"
                  className="hover:text-white min-[1700px]:!text-lg transition-colors"
                >
                  Terms of Service
                </a>
              </li>
            </ul>
          </motion.div>
        </motion.div>

        {/* Copyright */}
        <motion.div
          className="pt-8 text-center"
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <p className="text-gray-500 min-[1700px]:!text-lg">
            ©{new Date().getFullYear()} GoEscapify. All rights reserved.
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
