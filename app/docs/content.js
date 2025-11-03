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

Get your account set up and start using the app in just a few steps.

## Sign Up
Create your account at the <link>http://localhost:3000/signup|signup page</link>.

## Configure Settings
After signing up, you'll be redirected to the <link>http://localhost:3000/onboarding|onboarding page</link> to configure your initial settings. You can always access and modify these settings later.

## Add Team Members
To invite team members to your workspace:

1. Go to <link>http://localhost:3000/team|Team Management</link>
2. Click "Generate Invite Link"
3. Share the link with your team member

They'll be able to join your workspace using this link.

---

<b>Next:</b> <link>http://localhost:3000/docs/add-script|Add Script to Your Website</link>`,
    path: ["Getting Started"],
    slug: "getting-started",
  },
  "Add Script": {
    content: `# Add Script to Your Website

Install the tracking script to start collecting data and enhance your users experience.

## Installation
Copy the script below and paste it into your <link>http://localhost:3000/settings/script|website's HTML</link>:

### JavaScript
\`\`\`javascript
<script src="https://yourapp.com/script.js"></script>
\`\`\`

### HTML
\`\`\`html
<script src="https://yourapp.com/script.js"></script>
\`\`\`

### PHP
\`\`\`php
<script src="https://yourapp.com/script.js"></script>
\`\`\`

### Python (Django/Flask)
\`\`\`python
<script src="https://yourapp.com/script.js"></script>
\`\`\`

## Where to Add It
<b>Add the script to your landing page only.</b> The script will automatically handle tracking across your site once loaded on the initial page.

## Verification
After adding the script, refresh your landing page and check the <link>http://localhost:3000/dashboard|dashboard</link>. You should see confirmation that the script is active.

---

<b>Next:</b> <link>http://localhost:3000/docs/integrations|Set Up Integrations</link>`,
    path: ["Add Script"],
    slug: "add-script",
  },
  Integrations: {
    isCategory: true,
    content: `# Integrations

Connect with booking platforms to automatically sync your data and streamline your workflow.

---

<b>Available:</b> <link>http://localhost:3000/docs/integrations/resova|Resova</link> · <link>http://localhost:3000/docs/integrations/bookeo|Bookeo</link>`,
    path: ["Integrations"],
    slug: "integrations",
    children: {
      Resova: {
        content: `# Resova Integration

Sync your bookings with Resova's booking platform in real-time.

## Setup
1. Log into your <link>https://resova.com|Resova account</link>
2. Navigate to API Settings
3. Copy your API key
4. Paste it in our <link>http://localhost:3000/settings/integrations|Settings page</link> under Integrations
5. Click "Enable Sync"

## What Gets Synced
- Real-time booking data
- Customer information
- Availability updates

## Troubleshooting
If you encounter any issues with the Resova integration, contact <link>https://resova.com/support|Resova support</link> directly as the issue may be on their end.

For more details about Resova's API, see their <link>https://resova.com/docs|official documentation</link>.

---

<b>Next:</b> <link>http://localhost:3000/docs/integrations/bookeo|Bookeo Integration</link>`,
        path: ["Integrations", "Resova"],
        slug: "integrations/resova",
      },
      Bookeo: {
        content: `# Bookeo Integration

Sync your bookings with Bookeo's booking platform automatically.

## Setup
1. Log into your <link>https://bookeo.com|Bookeo account</link>
2. Go to Settings > API Access
3. Generate your API key
4. Add it in our <link>http://localhost:3000/settings/integrations|Settings page</link> under Integrations
5. Click "Enable Sync"

## What Gets Synced
- Booking data in real-time
- Customer details
- Calendar availability

## Troubleshooting
If you run into problems with the Bookeo integration, reach out to <link>https://bookeo.com/support|Bookeo support</link> as they may need to check their API on their side.

For more information about Bookeo's API, check their <link>https://bookeo.com/api-docs|API documentation</link>.

---

<b>Next:</b> <link>http://localhost:3000/docs/troubleshooting|Troubleshooting</link>`,
        path: ["Integrations", "Bookeo"],
        slug: "integrations/bookeo",
      },
    },
  },
  Troubleshooting: {
    content: `# Troubleshooting

Solutions to common issues and error codes you might encounter.

## Common Error Codes

### Error 400 - Bad Request
The request was malformed or missing required parameters. Check that all required fields are filled out correctly in the <link>http://localhost:3000/settings|settings</link>.

### Error 401 - Unauthorized
Your API key is invalid or expired. Generate a new API key in <link>http://localhost:3000/settings/api|API Settings</link>.

### Error 403 - Forbidden
You don't have permission to access this resource. Check your <link>http://localhost:3000/account/permissions|account permissions</link> or contact your administrator.

### Error 404 - Not Found
The requested resource doesn't exist. Verify the URL or resource ID in your <link>http://localhost:3000/dashboard|dashboard</link>.

### Error 429 - Rate Limit Exceeded
You've made too many requests. Wait a few minutes before trying again or <link>http://localhost:3000/pricing|upgrade your plan</link> for higher limits.

### Error 500 - Server Error
Something went wrong on our end. Try again in a few minutes. If the problem continues, <link>http://localhost:3000/contact|contact support</link>.

### Error 503 - Service Unavailable
The service is temporarily down for maintenance. Check our <link>https://status.example.com|status page</link> for updates.

## Script Not Loading
If the script isn't working on your website:

- Check that you copied the entire script tag from the <link>http://localhost:3000/settings/script|script settings</link>
- Make sure it's placed in the HTML of your landing page
- Open your browser's console (F12) to check for error messages
- Verify your internet connection is stable

## Integration Sync Issues
If your booking integration isn't syncing:

- Verify your API key is correct and active in <link>http://localhost:3000/settings/integrations|integration settings</link>
- Check that the integration is enabled
- Make sure your booking platform account is active
- Review any error messages in the integration logs

Still having problems? <link>http://localhost:3000/contact|Contact our support team</link> and include any error codes you're seeing.

---

<b>Back to:</b> <link>http://localhost:3000/docs/getting-started|Getting Started</link>`,
    path: ["Troubleshooting"],
    slug: "troubleshooting",
  },
};

// Parser functions - Stripe-inspired design
export const parseContent = (text) => {
  if (!text) return [];

  const lines = text.split("\n");
  const elements = [];
  let codeBlock = null;
  let codeLines = [];

  lines.forEach((line, idx) => {
    // Code block handling - Stripe style
    if (line.trim().startsWith("```")) {
      if (codeBlock === null) {
        codeBlock = line.trim().substring(3);
        codeLines = [];
        return;
      } else {
        elements.push(
          <div
            key={idx}
            className="my-6 rounded-xl overflow-hidden border border-[var(--primary-border-color)] bg-[var(--secondary-bg)]"
          >
            <div className="flex items-center justify-between px-4 py-2 bg-[var(--modal-secondary-bg)] border-b border-[var(--primary-border-color)]">
              <span className="text-xs font-semibold text-[var(--secondary-text)] uppercase tracking-wider">
                {codeBlock}
              </span>
              <button className="text-xs font-medium text-[var(--secondary-text)] hover:text-[var(--components-main-color)] transition-colors">
                Copy
              </button>
            </div>
            <pre className="p-4 overflow-x-auto bg-[var(--secondary-bg)]">
              <code className="text-sm font-mono text-[var(--components-main-color)] leading-relaxed">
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
      elements.push(<div key={idx} className="h-2" />);
      return;
    }

    // Horizontal rule - Stripe style
    if (line.trim() === "---") {
      elements.push(
        <hr
          key={idx}
          className="my-10 border-t border-[var(--primary-border-color)] opacity-30"
        />
      );
      return;
    }

    // Headings - Stripe style with better hierarchy
    if (line.startsWith("# ")) {
      elements.push(
        <h1
          key={idx}
          className="text-5xl font-bold mb-4 mt-2 text-[var(--contrast-color)] tracking-tight leading-tight"
        >
          {parseLine(line.substring(2))}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      elements.push(
        <h2
          key={idx}
          className="text-3xl font-semibold mb-4 mt-12 text-[var(--contrast-color)] tracking-tight leading-tight"
        >
          {parseLine(line.substring(3))}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h3
          key={idx}
          className="text-xl font-semibold mb-3 mt-8 text-[var(--contrast-color)] tracking-tight leading-tight"
        >
          {parseLine(line.substring(4))}
        </h3>
      );
    }
    // Bullet lists - cleaner Stripe style
    else if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      elements.push(
        <li
          key={idx}
          className="ml-6 mb-2 text-[var(--components-main-color)] leading-relaxed list-disc marker:text-[var(--secondary-text)]"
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
          className="ml-6 mb-2 list-decimal text-[var(--components-main-color)] leading-relaxed marker:text-[var(--secondary-text)] marker:font-medium"
        >
          {parseLine(line.trim().replace(/^\d+\.\s/, ""))}
        </li>
      );
    }
    // Regular paragraph - Stripe's comfortable reading width
    else {
      elements.push(
        <p
          key={idx}
          className="mb-4 leading-7 text-[var(--components-main-color)] text-base"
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
          <em key={i} className="italic text-[var(--components-main-color)]">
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
            target="_blank"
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
