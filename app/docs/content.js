"use client";

import React from "react";

// Storage keys
export const STORAGE_KEYS = {
  THEME: "theme",
};

// Theme management functions
export const getInitialTheme = () => {
  if (typeof window === "undefined") return "light";
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEYS.THEME);
    return saved || "light";
  } catch {
    return "light";
  }
};

export const setTheme = (theme) => {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {}
  document.documentElement.setAttribute("data-theme", theme);
};

// Documentation content
export const docsContent = {
  "Getting Started": {
    content: `# Getting Started

Get started in just a few quick steps.

## Sign Up
Create your account at the <link>http://localhost:3000/signup|signup page</link>.

## After Sign Up
Once your account is created and payment is complete, you'll be redirected to a short thank-you page.

## Onboarding
After that, you'll be automatically redirected to the <link>http://localhost:3000/onboarding|onboarding page</link> where you'll set up your website and initial settings.

--- 

<b>Next:</b> <link>http://localhost:3000/docs/set-up|Set Up</link>`,
    path: ["Getting Started"],
    slug: "getting-started",
  },

  "Set Up": {
    content: `# Set Up

Configure your escape room promotion in a few simple steps.

## Website URL
Enter the main URL of your escape room website.  

## Trigger Settings
Choose **when** the game should open:
- When the visitor's cursor moves toward closing the tab
- After a certain amount of time without activity

## Discount Options
Select the **type** of discount you want to offer and set its **value**.  
The coupon will automatically appear when a player finishes the game.

## Booking System Connection
If you use a booking system (like Resova or Bookeo), you'll need to connect it here.  
See <link>http://localhost:3000/docs/integrations|Integrations</link> for detailed setup instructions.

You can always revisit or change these settings later from the onboarding page.

---

<b>Next:</b> <link>http://localhost:3000/docs/integrations|Integrations</link>`,
    path: ["Set Up"],
    slug: "set-up",
  },

  Integrations: {
    isCategory: true,
    content: `# Integrations

Connect your booking platform to automatically apply discounts and track bookings.

## Currently Available
- <link>http://localhost:3000/docs/integrations/resova|Resova</link>
- <link>http://localhost:3000/docs/integrations/bookeo|Bookeo</link>

If you're using a different booking system, <link>http://localhost:3000/contact|contact us</link> to request an integration.

---

<b>Next:</b> <link>http://localhost:3000/docs/add-script|Add Script to Your Website</link>`,
    path: ["Integrations"],
    slug: "integrations",
    children: {
      Resova: {
        content: `<warning>This guide references external Resova documentation. For the most up-to-date integration steps, please consult Resova's official documentation.</warning>

# Resova Integration

Follow Resova's setup guide and connect it to your account.

## How to Set Up
1. Log in to your <link>https://resova.com|Resova account</link>
2. Go to API Settings
3. Copy your API key
4. Paste it under <link>http://localhost:3000/settings/integrations|Integrations</link> in your dashboard
5. Click "Enable Sync"

That's it — your bookings and discounts will now sync automatically.

For more details, follow <link>https://resova.com/docs|Resova's official documentation</link>.

---

<b>Next:</b> <link>http://localhost:3000/docs/integrations/bookeo|Bookeo Integration</link>`,
        path: ["Integrations", "Resova"],
        slug: "integrations/resova",
      },
      Bookeo: {
        content: `<warning>This guide references external Bookeo documentation. For the most up-to-date integration steps, please consult Bookeo's official documentation.</warning>

# Bookeo Integration

Connect your Bookeo account to automatically apply discount codes and track conversions.

## How to Set Up
1. Log in to your <link>https://bookeo.com|Bookeo account</link>
2. Go to Settings → API Access
3. Generate your API key
4. Paste it under <link>http://localhost:3000/settings/integrations|Integrations</link> in your dashboard
5. Click "Enable Sync"

Once connected, your data will sync automatically.

For detailed instructions, check <link>https://bookeo.com/api-docs|Bookeo's API documentation</link>.

---

<b>Next:</b> <link>http://localhost:3000/docs/add-script|Add Script</link>`,
        path: ["Integrations", "Bookeo"],
        slug: "integrations/bookeo",
      },
    },
  },

  "Add Script": {
    content: `# Add Script to Your Website

Once everything is set up, you'll need to add a small script to your website.

## Copy the Script
Copy your unique script from the <link>http://localhost:3000/onboarding|onboarding page</link>.

## Locate Your Landing Page
Find the main page of your website — the one most visitors see first.

If you're unsure where to place it, <link>http://localhost:3000/contact|contact us</link> and we'll guide you.

## Paste the Script
Paste the script just before the closing </body> tag in your website's HTML.  
Once added, the game will automatically show up to visitors based on your chosen triggers.

---

<b>Next:</b> <link>http://localhost:3000/docs/troubleshooting|Troubleshooting</link>`,
    path: ["Add Script"],
    slug: "add-script",
  },

  Troubleshooting: {
    content: `# Troubleshooting

If something isn't working, check these quick solutions.

## Script Issues
- Make sure the full script tag was copied from <link>http://localhost:3000/onboarding|onboarding</link>
- Ensure it's placed correctly in your landing page HTML
- Open the browser console (F12) to check for any error messages

## Error Messages
If you see an error code inside the embedded game, note it down.  
You can check our dashboard for details or send the code to support.

## Integration Problems
- Confirm your API key is correct in <link>http://localhost:3000/settings/integrations|Integrations</link>
- Make sure the integration is enabled
- Verify your booking platform account is active

## Still Having Issues?
If the problem continues, <link>http://localhost:3000/contact|contact our support team</link> — we'll help you resolve it.

---

<b>Back to:</b> <link>http://localhost:3000/docs/getting-started|Getting Started</link>`,
    path: ["Troubleshooting"],
    slug: "troubleshooting",
  },
};

// Parser functions - Modern docs design
export const parseContent = (text) => {
  if (!text) return [];

  const lines = text.split("\n");
  const elements = [];
  let codeBlock = null;
  let codeLines = [];

  lines.forEach((line, idx) => {
    // Code block handling - modern style
    if (line.trim().startsWith("```")) {
      if (codeBlock === null) {
        codeBlock = line.trim().substring(3);
        codeLines = [];
        return;
      } else {
        elements.push(
          <div
            key={idx}
            className="my-4 rounded-lg overflow-hidden bg-[#1a1a1a] border border-[#333]"
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#0d0d0d] border-b border-[#333]">
              <span className="text-xs font-mono text-[#888] tracking-wide">
                {codeBlock || "code"}
              </span>
              <button className="text-xs text-[#888] hover:text-[#fff] transition-colors">
                Copy
              </button>
            </div>
            <pre className="p-4 overflow-x-auto">
              <code className="text-sm font-mono text-[#e8e8e8] leading-relaxed">
                {codeLines.join("\n")}
              </code>
            </pre>
          </div>
        );
        codeBlock = null;
        codeLines = [];
        return;
      }
    }

    if (codeBlock !== null) {
      codeLines.push(line);
      return;
    }

    // Empty lines
    if (!line.trim()) {
      elements.push(<div key={idx} className="h-3" />);
      return;
    }

    // Horizontal rule
    if (line.trim() === "---") {
      elements.push(
        <hr
          key={idx}
          className="my-8 border-t border-[var(--primary-border-color)] opacity-20"
        />
      );
      return;
    }

    // Headings - cleaner hierarchy
    if (line.startsWith("# ")) {
      elements.push(
        <h1
          key={idx}
          className="text-4xl font-semibold mb-1 mt-1 text-[var(--contrast-color)] tracking-tight"
        >
          {parseLine(line.substring(2))}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2
          key={idx}
          className="text-2xl font-semibold mb-2 mt-2 text-[var(--contrast-color)] tracking-tight"
        >
          {parseLine(line.substring(3))}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3
          key={idx}
          className="text-lg font-semibold mb-2 mt-6 text-[var(--contrast-color)] tracking-tight"
        >
          {parseLine(line.substring(4))}
        </h3>
      );
    }
    // Bullet lists - minimal style
    else if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      elements.push(
        <li
          key={idx}
          className="ml-5 mb-2.5 text-[var(--secondary-text)] leading-relaxed list-disc marker:text-[var(--secondary-text)] text-[15px]"
        >
          {parseLine(line.trim().substring(2))}
        </li>
      );
    }
    // Numbered lists
    else if (/^\d+\.\s/.test(line.trim())) {
      elements.push(
        <li
          key={idx}
          className="ml-5 mb-2.5 list-decimal text-[var(--secondary-text)] leading-relaxed marker:text-[var(--secondary-text)] text-[15px]"
        >
          {parseLine(line.trim().replace(/^\d+\.\s/, ""))}
        </li>
      );
    }
    // Regular paragraph
    else {
      elements.push(
        <p
          key={idx}
          className="mb-4 leading-relaxed text-[var(--secondary-text)] text-[15px]"
        >
          {parseLine(line)}
        </p>
      );
    }
  });

  return elements;
};

export const parseLine = (text) => {
  const parts = [];
  let currentText = "";
  let i = 0;

  while (i < text.length) {
    // Warning callout
    if (text.substring(i, i + 9) === "<warning>") {
      if (currentText) {
        parts.push(currentText);
        currentText = "";
      }
      const endTag = text.indexOf("</warning>", i);
      if (endTag !== -1) {
        const warningText = text.substring(i + 9, endTag);
        parts.push(
          <div
            key={i}
            className="flex gap-3 p-4 mb-6 bg-[#2d2410] border border-[#5c4a1f] rounded-lg"
          >
            <svg
              className="w-5 h-5 mt-0.5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="#f59e0b"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <p className="text-sm text-[#fbbf24] leading-relaxed">
              {warningText}
            </p>
          </div>
        );
        i = endTag + 10;
        continue;
      }
    }

    if (text.substring(i, i + 3) === "<b>") {
      if (currentText) {
        parts.push(currentText);
        currentText = "";
      }
      const endTag = text.indexOf("</b>", i);
      if (endTag !== -1) {
        parts.push(
          <strong
            key={i}
            className="font-semibold text-[var(--contrast-color)]"
          >
            {text.substring(i + 3, endTag)}
          </strong>
        );
        i = endTag + 4;
        continue;
      }
    } else if (text.substring(i, i + 3) === "<i>") {
      if (currentText) {
        parts.push(currentText);
        currentText = "";
      }
      const endTag = text.indexOf("</i>", i);
      if (endTag !== -1) {
        parts.push(
          <em key={i} className="italic text-[var(--secondary-text)]">
            {text.substring(i + 3, endTag)}
          </em>
        );
        i = endTag + 4;
        continue;
      }
    } else if (text.substring(i, i + 6) === "<link>") {
      if (currentText) {
        parts.push(currentText);
        currentText = "";
      }
      const endTag = text.indexOf("</link>", i);
      if (endTag !== -1) {
        const linkContent = text.substring(i + 6, endTag);
        const [url, linkText] = linkContent.split("|");
        parts.push(
          <a
            key={i}
            href={url}
            rel="noopener noreferrer"
            className="text-[var(--profile-button-text)] font-medium hover:text-[var(--profile-icon)] transition-colors underline decoration-1 underline-offset-2"
          >
            {linkText || url}
          </a>
        );
        i = endTag + 7;
        continue;
      }
    }
    currentText += text[i];
    i++;
  }

  if (currentText) {
    parts.push(currentText);
  }

  return parts.length > 0 ? parts : text;
};
