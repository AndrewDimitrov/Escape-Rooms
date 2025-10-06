"use client";

import React from "react";
import { Twitter, Github } from "lucide-react";
import { motion } from "framer-motion";

const fadeUpVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Footer() {
  return (
    <footer className="bg-black text-gray-400 px-8 py-12">
      <div className="max-w-7xl mx-auto">
        {/* Main Footer Content */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-4 gap-12 pb-8 border-b border-gray-800"
          variants={fadeUpVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          transition={{ duration: 0.8, staggerChildren: 0.2 }}
        >
          {/* Brand Section */}
          <motion.div variants={fadeUpVariants}>
            <h3 className="text-white text-xl font-semibold mb-4">
              CryptoTrade
            </h3>
            <p className="text-gray-400 mb-6">
              Empowering traders with advanced crypto trading solutions.
            </p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-white transition-colors">
                <Twitter size={20} />
              </a>
              <a href="#" className="hover:text-white transition-colors">
                <Github size={20} />
              </a>
            </div>
          </motion.div>

          {/* Trading Section */}
          <motion.div variants={fadeUpVariants}>
            <h4 className="text-white text-lg font-medium mb-4">Trading</h4>
            <ul className="space-y-3">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Markets
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Trading Fees
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Resources Section */}
          <motion.div variants={fadeUpVariants}>
            <h4 className="text-white text-lg font-medium mb-4">Resources</h4>
            <ul className="space-y-3">
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Trading Guide
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white transition-colors">
                  Market Analysis
                </a>
              </li>
            </ul>
          </motion.div>

          {/* Legal Section */}
          <motion.div variants={fadeUpVariants}>
            <h4 className="text-white text-lg font-medium mb-4">Legal</h4>
            <ul className="space-y-3">
              <li>
                <a href="/privacy-policy" className="hover:text-white transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/tos" className="hover:text-white transition-colors">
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
          transition={{ duration: 0.8, delay: 0.5 }}
        >
          <p className="text-gray-500">
            © 2025 EscapeBoost. All rights reserved.
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
