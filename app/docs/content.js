"use client";

import React from "react";
import Image from "next/image";

// Storage keys
export const STORAGE_KEYS = {
  THEME: "theme",
};

// Theme management functions
export const getInitialTheme = () => {
  if (typeof window === "undefined") return "system";
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  if (savedTheme) return savedTheme;
  return "system";
};

export const setTheme = (theme) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const effectiveTheme = theme === "system" ? systemTheme : theme;
  document.documentElement.setAttribute("data-theme", effectiveTheme);
};

// Documentation content
export const docsContent = {
  "Getting Started": {
    content: `# Getting Started
Welcome to our documentation! This guide will help you get up and running quickly.

## Installation
To install our app, follow these simple steps:

1. Download the installer
2. Run the setup wizard
3. Configure your preferences

## Quick Start
Here's a <b>quick example</b> to get you started:

- Create a new project
- Add your first component
- Run the development server

<i>You're now ready to build amazing things!</i>

## Need Help?
Visit our <link>https://example.com/support|support page</link> for assistance.`,
    path: ["Getting Started"],
    slug: "getting-started",
  },
  "API Reference": {
    content: `# API Reference
Complete reference for all API endpoints.

## Authentication
All API requests require authentication using an API key.

## Rate Limits
- Free tier: <b>100 requests/hour</b>
- Pro tier: <b>1000 requests/hour</b>
- Enterprise: <i>Unlimited</i>

## Example Image
<img></img>`,
    path: ["API Reference"],
    slug: "api-reference",
  },
  Integrations: {
    isCategory: true,
    content: `# Integrations
Connect our app with your favorite services.

## Available Integrations
Choose from our wide range of integrations to enhance your workflow.

<img></img>`,
    path: ["Integrations"],
    slug: "integrations",
    children: {
      Resova: {
        content: `# Resova Integration
Integrate with Resova booking system.

## Setup Steps
1. Get your Resova API key
2. Add credentials to settings
3. <b>Enable sync</b>

## Features
- Real-time booking sync
- Customer data integration
- <i>Automatic updates</i>

## Learn More
Check out the <link>https://resova.com/docs|official Resova documentation</link> for more details.

<img></img>`,
        path: ["Integrations", "Resova"],
        slug: "integrations/resova",
      },
      Stripe: {
        content: `# Stripe Integration
Accept payments with Stripe.

## Configuration
Add your Stripe keys in the settings panel.

## Supported Features
- One-time payments
- Subscriptions
- <b>Webhooks</b> for real-time updates

Visit <link>https://stripe.com|Stripe's website</link> to get started.`,
        path: ["Integrations", "Stripe"],
        slug: "integrations/stripe",
      },
      Zapier: {
        content: `# Zapier Integration
Automate workflows with Zapier.

## Connect Your Account
1. Visit Zapier dashboard
2. Search for our app
3. Authorize connection

<i>Create powerful automations with 5000+ apps!</i>

<img></img>`,
        path: ["Integrations", "Zapier"],
        slug: "integrations/zapier",
      },
    },
  },
  Troubleshooting: {
    content: `# Troubleshooting
Common issues and their solutions.

## App Won't Start
- Check system requirements
- Verify installation
- <b>Restart your device</b>

## Connection Issues
If you're experiencing connectivity problems:
- Check internet connection
- Verify firewall settings
- <i>Contact support if issues persist</i>

Need more help? <link>https://example.com/contact|Contact our support team</link>`,
    path: ["Troubleshooting"],
    slug: "troubleshooting",
  },
};

// Parser functions
export const parseContent = (text) => {
  if (!text) return [];

  const lines = text.split("\n");
  const elements = [];

  lines.forEach((line, idx) => {
    // Empty lines create spacing
    if (!line.trim()) {
      elements.push(<div key={idx} className="h-4" />);
      return;
    }

if (line.trim().startsWith("<img>") && line.trim().endsWith("</img>")) {
  const url = line.trim().substring(5, line.trim().length - 6);
  elements.push(
    <div key={idx} className="my-6">
      <Image
        src={url}
        alt="Documentation image"
        width={800}
        height={400}
        className="w-full rounded-lg border-2 border-[var(--primary-border-color)]"
      />
    </div>
  );
  return;
}

    // Parse headings
    if (line.startsWith("# ")) {
      elements.push(
        <h1
          key={idx}
          className="text-5xl font-extrabold mb-6 mt-8 text-[var(--components-main-color)] tracking-tight leading-tight border-b-4 border-[var(--primary-border-color)] pb-3"
        >
          {parseLine(line.substring(2))}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2
          key={idx}
          className="text-3xl font-bold mb-5 mt-10 text-[var(--components-main-color)] tracking-tight leading-snug border-l-4 border-[var(--contrast-color)] pl-4"
        >
          {parseLine(line.substring(3))}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3
          key={idx}
          className="text-2xl font-semibold mb-4 mt-8 text-[var(--components-main-color)] tracking-tight leading-snug"
        >
          {parseLine(line.substring(4))}
        </h3>
      );
    }
    // Parse bullet lists
    else if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      elements.push(
        <li
          key={idx}
          className="ml-6 mb-3 text-[var(--components-main-color)] leading-relaxed relative pl-6 before:content-['▸'] before:absolute before:left-0 before:text-[var(--contrast-color)] before:font-bold before:text-lg"
        >
          {parseLine(line.trim().substring(2))}
        </li>
      );
    }
    // Parse numbered lists
    else if (/^\d+\.\s/.test(line.trim())) {
      elements.push(
        <li
          key={idx}
          className="ml-6 mb-3 list-decimal text-[var(--components-main-color)] leading-relaxed pl-2"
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
          className="mb-5 leading-relaxed text-[var(--components-main-color)] text-base"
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
    // Parse bold: <b>text</b>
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
            className="font-bold text-[var(--components-main-color)]"
          >
            {text.substring(i + 3, endTag)}
          </strong>
        );
        i = endTag + 4;
        continue;
      }
    }
    // Parse italic: <i>text</i>
    else if (text.substring(i, i + 3) === "<i>") {
      if (currentText) {
        parts.push(currentText);
        currentText = "";
      }
      const endTag = text.indexOf("</i>", i);
      if (endTag !== -1) {
        parts.push(
          <em key={i} className="italic text-[var(--components-main-color)]">
            {text.substring(i + 3, endTag)}
          </em>
        );
        i = endTag + 4;
        continue;
      }
    }
    // Parse links: <link>url|text</link>
    else if (text.substring(i, i + 6) === "<link>") {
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
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--contrast-color)] font-semibold border-b-2 border-transparent hover:border-[var(--contrast-color)] transition-all"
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
