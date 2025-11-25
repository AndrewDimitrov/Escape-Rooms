---
title: "WordPress"
slug: "add-game/wordpress"
path: ["Add Game", "WordPress"]
---

# Add Script to WordPress

There are multiple ways to add your game script to a WordPress website.  
Below are the <b>two easiest methods</b>, starting with the recommended one.

## Recommended Method: Using a Plugin (Easiest & Safest)

1. Log in to your WordPress dashboard.
2. In the left menu, go to <b>Plugins → Add New</b>.
3. Search for "<b>WPCode</b>".
4. Install “<b>WPCode – Insert Headers and Footers + Custom Code Snippets</b>”.
5. Activate the plugin.
6. In the left menu, go to <b>Code Snippets → Header & Footer</b>.
7. Scroll down to the <b>Footer</b> box.
8. Paste your script into the <b>Footer</b> box.
9. Click "<b>Save Changes</b>" at the top.

This method is the easiest for most users and avoids editing theme files.

## Alternative Method: Editing the Footer File (Advanced)

<warning>Be careful when editing theme files - a small mistake here can break your website. If you're unsure, use the plugin method above.</warning>

1. Log in to your WordPress dashboard.
2. In the left menu, go to <b>Tools → Theme File Editor</b>.

- If you don't see it under Tools, check <b>Appearance → Theme File Editor</b>.

3. On the right side, find and select <b>footer.php</b>.
4. Scroll to the very bottom of the file.
5. Find a line that looks like this (almost at the end):

```html
</body>
```

6. Paste your script <b>right above that line</b>.
7. Click <b>Update File</b> to save your changes.

After adding the script, your game should now appear on your website.

<br>
<b>Next:</b> <link>http://localhost:3000/troubleshooting|Troubleshooting</link>
