---
title: "Resova Integration"
slug: "integrations/resova"
path: ["Integrations", "Resova"]
---

<warning>This guide references external Resova documentation. For the most accurate instructions, always refer to <link>https://info.resova.com/resova-knowledge-center/creating-and-managing-discount-codes|Resova's official documentation</link>.</warning>

# Resova Integration

To allow visitors who complete your game to redeem a discount, you must first create a discount code inside Resova.

## 1. Open Resova

When inside <link>https://app.resova.co.uk|Resova</link>, follow the steps below.

## 2. Go to the Discounts Page

1. In the left sidebar, go to <b>Marketing</b>.
2. Click <link>https://app.resova.co.uk/marketing/discounts|Discounts</link>.

- This will show you all existing discount codes.

## 3. Create a New Discount Code

1. Click the blue <b>+</b> button in the top-right corner.
2. Enter the <b>exact code</b> you set during <link>http://localhost:3000/onboarding|onboarding</link>.
3. Click <b>Create Discount</b>.

## 4. Configure the Discount (Public Code)

Inside the newly created discount:

- Under <b>General Settings</b>:
- Choose <b>General</b> as the discount type (this makes it usable by anyone).
- Inside <b>Redemption Type</b>, choose between a set amount or percentage, based on what you selected during <link>http://localhost:3000/onboarding|onboarding</link>.
- Set the discount value to match the value you configured during <link>http://localhost:3000/onboarding|onboarding</link>.
- Set the <b>quantity</b> to <b>Unlimited</b>.
- Set the value type to <b>Per Transaction</b>.

You can leave everything else inside <b>General Settings</b> and <b>Conditions</b> as it is.

## 5. Save Your Discount Code

Click <b>Save</b> in Resova.

The code is now ready to be used by anyone on your website after completing your game.

---

<br>
<b>Next:</b> <link>http://localhost:3000/docs/add-game|Add Game</link>
