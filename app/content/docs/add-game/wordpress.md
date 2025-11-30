---
title: "WordPress"
slug: "add-game/wordpress"
path: ["Add Game", "WordPress"]
---

# Add Your Script to WordPress

Follow these steps to add your game script to a WordPress website.  
This is the easiest and safest way to add custom code in WordPress.

## Recommended Method: Using a Plugin (Easiest & Safest)

1. Log in to your WordPress dashboard.
2. In the left menu, go to <b>Plugins → Add Plugin</b>.
3. Search for "<b>WPCode</b>".
4. Install "<b>WPCode – Insert Headers and Footers + Custom Code Snippets</b>".
5. Activate the plugin.
6. In the left menu, go to <b>Code Snippets → + Add Snippet</b>.
7. Search for and choose "<b>Add Your Custom Code (New Snippet)</b>".
8. When prompted with “Select the code type for your snippet:”

- Choose <b>HTML Snippet</b>

9. <b>In the code box, paste your script.</b> (You can find your script inside the <link>http://localhost:3000/onboarding|onboarding</link>)

10. Give your snippet a name, e.g. <b>Game Script</b>.
11. Under "<b>Insertion</b>", set:

- Insert Method → <b>Auto Insert</b>
- Location → <b>Site Wide Header</b>

12. Scroll down to "<b>Smart Conditional Logic</b>"

- Enable Logic
- Conditions → <b>Show</b>
- Click "<b>+ Add new group</b>"
- <i>By default it may show “Is logged-in” — click it to change it</i>
- Select <b>Where (Page)</b> → <b>Type of page</b>
- Set: <b>Type of page</b> → <b>Is</b> → <b>Homepage</b>

13. At the top click <b>Save Snippet</b> and make sure to <b>Activate the snippet</b>.

14. <b>(Important)</b> Make sure your WordPress homepage is correctly set:

- Go to <b>Settings → Reading</b>
- Under "<b>Your homepage displays</b>", select "<b>A static page</b>
- Choose the page you want to use as your <b>Homepage</b>
- This ensures your game loads on the correct page.

---

<br>
<b>Next:</b> <link>http://localhost:3000/troubleshooting|Troubleshooting</link>
