---
title: "HTML & Custom Websites"
slug: "add-game/html"
path: ["Add Game", "HTML & Custom Websites"]
---

<info>If you're not sure how to edit your website’s code, it may be easier to ask your website builder or contact <link>http://localhost:3000#support|our support</link> - we can add the script for you.</info>

# Add Your Script to HTML, React, Vue & Other Custom Websites

This guide applies to <b>any website built with code</b>, including:

- HTML / CSS / JavaScript
- React
- Vue
- Angular
- Svelte
- Astro
- Next.js / Nuxt
- Any other custom-coded website

---

<br>

## Step 1: Find Your Landing Page File

Your <b>landing page</b> is the page visitors see when they first open your website. (for example: `your-website.com/`).

## How to find it

### Common landing page file locations

| Framework/Platform | File Location |
| <b>Plain HTML</b> | `index.html` |
| <b>React</b> | `src/App.js`, `src/App.jsx`, `src/pages/Home.jsx` |
| <b>Next.js (App Router)</b> | `app/page.jsx` or `app/page.js` |
| <b>Next.js (Pages Router)</b> | `pages/index.js` |
| <b>Vue</b> | `App.vue` or your `/` route component |
| <b>Nuxt</b> | `pages/index.vue` |
| <b>SvelteKit</b> | `src/routes/+page.svelte` |
| <b>Angular</b> | `src/app/app.component.html` |

### If you still can’t find it

1. <b>Search your project</b> for text that appears on your actual homepage (e.g., your main headline).
2. <b>Ask your website developer</b> or check your framework’s documentation.

---

<br>

## Step 2: Add the Script to Your Landing Page

You can find your script inside the <link>http://localhost:3000/onboarding|onboarding</link>.
<br>
<b>Option A: Your file has a `</body>` tag (HTML files)</b>

Paste your script right <b>above</b> the `</body>` tag at the bottom of the file:

```html
    <!-- Your Game Script -->
    <script src="http://localhost:3000/api/embed/YOUR_SCRIPT_ID" defer></script>
</body>
```

<b>Option B:</b> Your file is a component (React, Vue, Svelte, etc.)
Paste your script at the <b>bottom of the component</b> - inside the returned HTML/template.

```js
// React example
export default function Home() {
  return (
    <div>
      {/* Your existing content */}
      <Header />
      <MainContent />
      <Footer />

      {/* Your Game Script */}
      <script src="http://localhost:3000/api/embed/YOUR_SCRIPT_ID" defer></script>
    </div>
  );
}
```

---

<br>
<b>Next:</b> <link>http://localhost:3000/troubleshooting|Troubleshooting</link>
