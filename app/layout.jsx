import { SpeedInsights } from "@vercel/speed-insights/next";
import Toaster from "@/components/Toaster";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "GoEscapify - Increase Your Escape Room Bookings",
  description:
    "Boost your escape room bookings with interactive tools that convert website visitors into paying customers. Purpose-built for escape room owners.",
  icons: {
    icon: "/favicon.ico",
  },
};

if (typeof window !== "undefined") {
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      console.log("Layout shift:", entry);
    }
  });
  observer.observe({ entryTypes: ["layout-shift"] });
}

export default async function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme') || 'system';
                  if (theme === 'system') {
                    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.setAttribute('data-theme', theme);
                } catch(e){}
              })();
            `,
          }}
        />
        {process.env.NODE_ENV === "production" && (
          <script
            defer
            src="https://cloud.umami.is/script.js"
            data-website-id="0617294b-cd93-483e-8486-66776de920ec"
          ></script>
        )}
      </head>
      <body className={inter.className}>
        <Toaster />
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
