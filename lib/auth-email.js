export async function sendVerificationRequest({
  identifier: email,
  url,
  provider,
}) {
  const { host } = new URL(url);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${provider.apiKey}`,
    },
    body: JSON.stringify({
      from: provider.from,
      to: email,
      subject: "Sign in to GoEscapify",
      html: htmlEmail({ url, host, email }),
      text: textEmail({ url, host }),
    }),
  });

  if (!res.ok) {
    throw new Error("Resend error: " + JSON.stringify(await res.json()));
  }
}

function htmlEmail({ url, host, email }) {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign in to ${host}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border: 1px solid black; border-radius: 8px;">
          
          <!-- Header -->
          <tr>
            <td style="padding: 40px 40px 24px; text-align: center;">
              <h1 style="margin: 0; color: #000000; font-size: 24px; font-weight: 600;">
                Sign in to GoEscapify
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 0 40px 40px;">
              <p style="margin: 0 0 32px; color: rgb(17, 24, 39); font-size: 16px; line-height: 24px; text-align: center;">
                Click the button below to sign in to your account.
              </p>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 0 0 32px;">
                    <a href="${url}" target="_blank" style="display: inline-block; background-color: #000000; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 500; padding: 14px 32px; border-radius: 6px;">
                      Sign In to GoEscapify
                    </a>
                  </td>
                </tr>
              </table>

              <hr style="border: none; border-top: 1px solid black; margin: 0 0 24px 0;" />

              <p style="margin: 0; color: #6b7280; font-size: 13px; line-height: 18px; text-align: center;">
                If you didn't request this email, you can safely ignore it.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 20px 40px; text-align: center; border-top: 1px solid black; border-radius: 0 0 8px 8px;">
              <p style="margin: 0; color: #6b7280; font-size: 12px; line-height: 16px;">
                © ${new Date().getFullYear()} GoEscapify
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

function textEmail({ url, host }) {
  return `Sign in to GoEscapify\n\n${url}\n\n`;
}
