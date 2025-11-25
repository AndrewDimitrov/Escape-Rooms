---
title: "React/Next.js/Vue"
slug: "add-game/react"
path: ["Add Game", "React/Next.js/Vue"]
---

# Add Script to React, Next.js, or Vue

Follow these steps to add your game script to modern JavaScript frameworks.

## Next.js

Add the script to your `_document.js` or `_document.tsx` file:

```javascript
import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html>
      <Head />
      <body>
        <Main />
        <NextScript />

        {/* Your game script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
            // Your script code here
          `,
          }}
        />
      </body>
    </Html>
  );
}
```

## React (Create React App)

Add the script to your `public/index.html` file, just before the closing `</body>` tag.

## Vue

Add the script to your `public/index.html` file, just before the closing `</body>` tag.

<info>After adding the script, redeploy your application for the changes to take effect.</info>

---

<b>Next:</b> <link>http://localhost:3000/troubleshooting|Troubleshooting</link>
