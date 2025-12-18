"use client";
import React from "react";
import Prism from "prismjs";
import "prismjs/themes/prism.css"; // or another theme

// Parser functions - Spacious, modern design
export const parseContent = (text) => {
  if (!text) return [];
  const lines = text.split("\n");
  const elements = [];
  let codeBlock = null;
  let codeLines = [];
  let numberedListItems = [];

  const flushNumberedList = (idx) => {
    if (numberedListItems.length > 0) {
      elements.push(
        <ol key={`ol-${idx}`} className="ml-8 mb-2 space-y-2">
          {numberedListItems}
        </ol>
      );
      numberedListItems = [];
    }
  };

  lines.forEach((line, idx) => {
    const textToCopy = codeLines.join("\n");

    // Code block handling - elevated card style
    if (line.trim().startsWith("```")) {
      if (codeBlock === null) {
        flushNumberedList(idx);
        codeBlock = line.trim().substring(3);
        codeLines = [];
        return;
      } else {
        elements.push(
          <div
            key={idx}
            className="my-8 rounded-xl overflow-hidden bg-[var(--primary-bg)] border border-[var(--primary-border-color)] shadow-lg"
          >
            <div className="flex items-center justify-between px-5 py-3.5 bg-[var(--secondary-bg)] border-b border-[var(--primary-border-color)]">
              <span className="text-xs font-mono text-[var(--secondary-text)] tracking-wider uppercase">
                {codeBlock || "code"}
              </span>

              <button
                className="text-xs text-[var(--contrast-color)] transition-all duration-100 px-3 py-1 rounded-md hover:opacity-80 active:opacity-90 cursor-pointer"
                onClick={() => {
                  navigator.clipboard
                    .writeText(textToCopy)
                    .catch((err) => console.error("Failed to copy: ", err));
                }}
              >
                Copy
              </button>
            </div>
            <pre className="p-6 overflow-x-auto">
              <code
                className="text-[15px] font-mono leading-loose"
                dangerouslySetInnerHTML={{
                  __html: Prism.highlight(
                    codeLines.join("\n"),
                    Prism.languages[codeBlock] || Prism.languages.plaintext,
                    codeBlock || "plaintext"
                  ),
                }}
              />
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
      flushNumberedList(idx);
      return;
    }

    if (line.trim() === "<br>") {
      flushNumberedList(idx);
      elements.push(<br key={idx}></br>);
      return;
    }

    // Horizontal rule - gradient style
    if (line.trim() === "---") {
      flushNumberedList(idx);
      elements.push(
        <div key={idx} className="mt-10 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--contrast-color)] opacity-30"></div>
          </div>
        </div>
      );
      return;
    }

    // Headings - Bold and spacious
    if (line.startsWith("# ")) {
      flushNumberedList(idx);
      elements.push(
        <h1
          key={idx}
          className="text-5xl font-bold mb-2 mt-4 text-[var(--contrast-color)] tracking-tight leading-tight"
        >
          {parseLine(line.substring(2))}
        </h1>
      );
    } else if (line.startsWith("## ")) {
      flushNumberedList(idx);
      elements.push(
        <h2
          key={idx}
          className="text-3xl font-bold mb-1 mt-10 text-[var(--contrast-color)] tracking-tight leading-tight"
        >
          {parseLine(line.substring(3))}
        </h2>
      );
    } else if (line.startsWith("### ")) {
      flushNumberedList(idx);
      elements.push(
        <h3
          key={idx}
          className="text-xl font-semibold mb-4 mt-10 text-[var(--contrast-color)] tracking-tight"
        >
          {parseLine(line.substring(4))}
        </h3>
      );
    }
    // Bullet lists - spacious with custom markers
    else if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      flushNumberedList(idx);
      elements.push(
        <li
          key={idx}
          className="ml-2 mb-2 mt-3 text-[var(--docsText)] leading-loose list-none relative text-[17px] pl-7 before:content-['→'] before:absolute before:left-0 before:text-[var(--profile-button-text)] before:font-bold"
        >
          {parseLine(line.trim().substring(2))}
        </li>
      );
    } else if (line.trim().startsWith("-- ")) {
      flushNumberedList(idx);
      elements.push(
        <p
          key={idx}
          className="ml-12 mb-3 text-[var(--docsText)] leading-loose text-[16px] pl-4 border-l-2 border-[var(--primary-border-color)] opacity-90"
        >
          {parseLine(line.trim().substring(3))}
        </p>
      );
    }
    // Numbered lists - enhanced spacing
    else if (/^\d+\.\s/.test(line.trim())) {
      const match = line.trim().match(/^(\d+)\.\s/);
      const listNumber = match ? parseInt(match[1]) : null;

      numberedListItems.push(
        <li
          key={idx}
          value={listNumber} // This preserves the original number
          className="list-decimal text-[var(--docsText)] leading-loose marker:text-[var(--profile-button-text)] marker:font-bold text-[17px]"
        >
          {parseLine(line.trim().replace(/^\d+\.\s/, ""))}
        </li>
      );
    }
    // Regular paragraph - more breathing room
    else {
      flushNumberedList(idx);
      elements.push(
        <p
          key={idx}
          className="leading-loose text-[var(--docsText)] text-[17px]"
        >
          {parseLine(line)}
        </p>
      );
    }
  });

  // Flush any remaining numbered list items
  flushNumberedList(lines.length);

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
            className="flex items-center gap-3 p-4 mb-6 bg-[var(--warning-bg)] border border-[#9b7928] rounded-lg"
          >
            <svg
              className="w-6 h-6 mt-0.5 flex-shrink-0"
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
            <p className="text-base text-[var(--contrast-color)] leading-relaxed">
              {parseLine(warningText)}
            </p>
          </div>
        );
        i = endTag + 10;
        continue;
      }
    }

    if (text.substring(i, i + 6) === "<info>") {
      if (currentText) {
        parts.push(currentText);
        currentText = "";
      }
      const endTag = text.indexOf("</info>", i);
      if (endTag !== -1) {
        const infoText = text.substring(i + 6, endTag);
        parts.push(
          <div
            key={i}
            className="flex items-center gap-3 p-4 mb-6 bg-[var(--docsInfoBg)] border border-blue-500 rounded-lg"
          >
            <svg
              className="w-6 h-6 mt-0.5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="#2563eb"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-base text-[var(--contrast-color)] leading-relaxed">
              {parseLine(infoText)}
            </p>
          </div>
        );
        i = endTag + 7;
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
        const boldText = text.substring(i + 3, endTag);
        parts.push(
          <strong
            key={i}
            className="font-semibold text-[var(--contrast-color)]"
          >
            {parseLine(boldText)}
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
        const italicText = text.substring(i + 3, endTag);
        parts.push(
          <em key={i} className="italic text-[var(--docsText)]">
            {parseLine(italicText)}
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

        // Automatically use correct domain based on environment
        const domain =
          process.env.NODE_ENV === "production"
            ? process.env.NEXT_PUBLIC_DOMAIN
            : "http://localhost:3000";

        let processedUrl;
        let isDocsLink = false;

        if (url.startsWith("/") || url.startsWith("#")) {
          processedUrl = `${domain}${url}`;
          isDocsLink = url.startsWith("/docs");
        } else if (url.includes("localhost")) {
          // Replace localhost URLs with correct domain
          processedUrl = url.replace("http://localhost:3000", domain);
          // Check if it's a docs link
          isDocsLink = url.includes("/docs");
        } else {
          // External URL, use as-is
          processedUrl = url;
        }

        parts.push(
          <a
            key={i}
            href={processedUrl}
            {...(!isDocsLink && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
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
