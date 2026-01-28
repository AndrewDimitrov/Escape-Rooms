/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
    ],
  },

  async headers() {
    return [
      {
        // Match all images in /public
        source: "/:all*(webp|jpg|jpeg|png|gif|svg)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },

  experimental: {
    turbo: {
      resolveAlias: {
        "next/dist/build/polyfills/polyfill-module": "./lib/modern-polyfill.js",
      },
    },
  },
};

export default nextConfig;
