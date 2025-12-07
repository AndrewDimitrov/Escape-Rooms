---
title: "Troubleshooting"
slug: "troubleshooting"
path: ["Troubleshooting"]
---

<warning>If you’re unsure what an error means or something still doesn’t work, <link>http://localhost:3000#support|contact support</link> - we can diagnose the issue for you.</warning>

# Troubleshooting

You can diagnose most issues by checking the browser’s developer console for error messages.

### Some error codes only appear after certain actions:

- <b>IMG_001</b> - appears <b>after the game is shown</b> (image loading).
- <b>NET_001</b> - appears <b>after the game is closed</b> (statistics tracking).
- <b>NET_002</b> - appears <b>after someone finishes the game</b> (coupon generation).
  All other errors appear <b>immediately</b> when the script loads.

<br>

<b>How to open it:</b>

- Windows/Linux: Press <b>F12</b> or <b>Ctrl + Shift + I</b>
- Mac: Press <b>Cmd + Option + I</b>

Then open the <b>Console</b> tab and look for messages starting with <b>[ERROR]</b>, <b>[WARNING]</b>, or an error code.

<br>

# Error Codes & How to Fix Them

Below is a list of all possible error codes your website may receive from the script.

---

<br>

## <b>DB_001 - Failed to connect to MongoDB</b>

<b>Severity:</b> 🔴 CRITICAL
<b>What it means:</b>
The game script tried to access your project data, but the server couldn’t connect to the database.

<b>This usually happens when:</b>

- Our servers are temporarily unavailable.

<b>How to fix:</b>
✔ Wait 10–20 seconds and refresh your website.  
✔ If this appears repeatedly, <link>contact support</link> - <b>this error is on our side, not yours</b>.

---

<br>

## <b>DB_002 - Project not found</b>

<b>Severity:</b> 🟠 ERROR
<b>What it means:</b>
Your embed script contains a token (ID) that does not match any active project.

<b>This usually happens when:</b>

- The script was pasted incorrectly.

<b>How to check:</b>

1. Go to <b><link>http://localhost:3000/onboarding|onboarding</link></b>.
2. Verify that the script on your website exactly matches the script shown in your <link>http://localhost:3000/onboarding|onboarding</link>.

<b>How to fix:</b>
✔ Re-copy the script from the <link>http://localhost:3000/onboarding|onboarding</link> page and paste it again.

- If you need help adding it, see the <link>http://localhost:3000/docs/add-game|Add Game</link> guide.

---

<br>

## <b>NET_001 - Failed to track statistics</b>

<b>Severity:</b> 🟡 WARNING
<b>What it means:</b>
The game ran correctly, but statistics could not be saved.

<b>This affects:</b>

- Dashboard statistics
- Game performance analytics

<b>Does it break the game?</b>
❌ No - the game will still work normally.

<b>How to fix:</b>
✔ Check your internet connection.  
✔ Refresh and try again.  
✔ If this keeps happening, notify <link>http://localhost:3000#support|support</link> (this is usually a server-side issue).

---

<br>

## <b>NET_002 - Failed to generate coupon</b>

<b>Severity:</b> 🟠 ERROR
<b>What it means:</b>
A visitor finished the game, but the system couldn’t generate a reward coupon.

<b>Most common causes:</b>

- Temporary network issues.

<b>How to fix:</b>
✔ Refresh the page and try again.

- If this issue continues, <link>http://localhost:3000#support|contact support</link> - we'll fix it for you.

---

<br>

## <b>IMG_001 - Failed to preload images</b>

<b>Severity:</b> 🟡 WARNING
<b>What it means:</b>
Some game assets (images) didn’t load before the game started.

<b>Does it break the game?</b>
❌ No - the game will still run.  
But users may briefly see placeholders instead of the images.

<b>Common causes:</b>

- Slow user connection
- Ad blockers (rare)

<b>How to fix:</b>
✔ Refresh the page  
✔ Try opening your website in a different browser  
✔ If all images consistently fail to load, <link>http://localhost:3000#support|contact support</link>

---

<br>

## Still Having Issues?

If you can’t resolve an issue or something doesn’t work right, message us directly: <b><link>http://localhost:3000#support|Contact Support</link></b>

We’ll check your setup and fix it for you - usually in a few minutes.
