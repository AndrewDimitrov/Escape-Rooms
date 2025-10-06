"use client";

import React from "react";
import { Check, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function PricingComponent() {
  return (
    <div
      id="pricing"
      className="min-h-screen bg-gradient-to-br from-slate-900 via-orange-900 to-slate-900 flex items-center justify-center p-6"
    >
      <motion.div
        className="max-w-md w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Pricing Card */}
        <div className="relative group">
          {/* Glow effect */}
          <motion.div
            className="absolute -inset-0.5 bg-gradient-to-r from-orange-600 to-amber-600 rounded-2xl blur opacity-75"
            animate={{
              opacity: [0.75, 1, 0.75],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          {/* Main card */}
          <motion.div
            className="relative bg-slate-900 rounded-2xl p-8 shadow-2xl border border-orange-500/20"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          >
            {/* Popular badge */}
            <motion.div
              className="absolute -top-4 left-1/2 transform -translate-x-1/2"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white px-6 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5 shadow-lg">
                <Zap className="w-4 h-4" />
                Most Popular
              </div>
            </motion.div>

            {/* Plan name */}
            <motion.div
              className="text-center mt-4 mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <h3 className="text-2xl font-bold text-white mb-2">
                Professional
              </h3>
              <p className="text-gray-400 text-sm">Perfect for growing teams</p>
            </motion.div>

            {/* Price */}
            <motion.div
              className="text-center mb-8"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5, type: "spring" }}
            >
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-gray-500 text-2xl line-through">$99</span>
                <span className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-400">
                  $49
                </span>
              </div>
              <p className="text-gray-400 mt-2">per month</p>
            </motion.div>

            {/* Features */}
            <motion.ul
              className="space-y-4 mb-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              {[
                "Unlimited projects",
                "Advanced analytics",
                "Priority support 24/7",
                "Custom integrations",
                "Team collaboration tools",
                "API access",
                "Regular updates & features",
              ].map((feature, index) => (
                <motion.li
                  key={index}
                  className="flex items-start gap-3"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.7 + index * 0.1, duration: 0.4 }}
                >
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center mt-0.5">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-gray-300">{feature}</span>
                </motion.li>
              ))}
            </motion.ul>

            {/* CTA Button */}
            <motion.button
              className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-orange-500/30"
              whileHover={{
                scale: 1.05,
                boxShadow: "0 20px 60px rgba(249, 115, 22, 0.5)",
              }}
              whileTap={{ scale: 0.98 }}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.4, duration: 0.5 }}
            >
              Get Started Now
            </motion.button>

            {/* Money back guarantee */}
            <motion.p
              className="text-center text-gray-500 text-sm mt-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.6, duration: 0.5 }}
            >
              30-day money-back guarantee
            </motion.p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
