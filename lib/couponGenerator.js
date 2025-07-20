import { nanoid } from "nanoid";

// Words related to escape rooms
const escapeRoomWords = [
  "ESCAPE",
  "PUZZLE",
  "RIDDLE",
  "MYSTERY",
  "CLUE",
  "LOCK",
  "KEY",
  "SECRET",
  "SOLVE",
  "QUEST",
  "CODE",
  "ROOM",
  "TIME",
  "TEAM",
  "LOGIC",
  "MIND",
  "GAME",
  "MAZE",
  "TRAP",
  "HINT",
  "FIND",
  "CRACK",
  "DECODE",
  "UNLOCK",
  "HIDDEN",
  "SEARCH",
  "MISSION",
  "ADVENTURE",
];

/**
 * Generates a unique coupon code using escape room related words and a random string
 * Format: WORD1-WORD2-XXX where XXX is a random string
 * @returns {string} The generated coupon code
 */
export function generateCouponCode() {
  const pick = () =>
    escapeRoomWords[Math.floor(Math.random() * escapeRoomWords.length)];
  return `${pick()}-${pick()}-${nanoid(3)}`.toUpperCase();
}

/**
 * Creates a new coupon object with the specified discount and expiration
 * @param {number} discountPercentage - The discount percentage for the coupon
 * @param {number} expiresInDays - Number of days until the coupon expires
 * @returns {Object} The coupon object
 */
export function createCoupon(discountPercentage, expiresInDays) {
  return {
    code: generateCouponCode(),
    discountPercentage,
    expiresAt: new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000),
    isUsed: false,
    usedAt: null,
    createdAt: new Date(),
  };
}
