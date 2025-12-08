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
      subject: `Sign in to ${host}`,
      html: htmlEmail({ url, host, email }),
      text: textEmail({ url, host }),
    }),
  });

  if (!res.ok) {
    throw new Error("Resend error: " + JSON.stringify(await res.json()));
  }
}

function htmlEmail({ url, host, email }) {
  const brandColor = "#3b82f6";
  const buttonText = "#ffffff";
  const buttonBackground = brandColor;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign in to ${host}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 0;">
    <tr>
      <td align="center">
        <!-- Main Container -->
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          
          <!-- Header with gradient -->
          <tr>
            <td style="background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%); padding: 40px 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; letter-spacing: -0.5px;">
                Welcome back!
              </h1>
            </td>
          </tr>

          <!-- Body Content -->
          <tr>
            <td style="padding: 40px;">
              <p style="margin: 0 0 24px; color: #374151; font-size: 16px; line-height: 24px;">
                Hello,
              </p>
              <p style="margin: 0 0 32px; color: #374151; font-size: 16px; line-height: 24px;">
                Click the button below to sign in to your account at <strong>${host}</strong>:
              </p>

              <!-- CTA Button -->
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding: 0 0 32px;">
                    <a href="${url}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, ${buttonBackground} 0%, #8b5cf6 100%); color: ${buttonText}; text-decoration: none; font-size: 16px; font-weight: 600; padding: 16px 40px; border-radius: 8px; box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);">
                      Sign in to ${host}
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Security Info Box -->
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border-left: 4px solid ${brandColor}; border-radius: 6px; padding: 16px; margin-bottom: 24px;">
                <tr>
                  <td>
                    <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 20px;">
                      🔒 <strong>Security note:</strong> This link will expire in 24 hours and can only be used once.
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 16px; color: #6b7280; font-size: 14px; line-height: 20px;">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="margin: 0 0 32px; color: #3b82f6; font-size: 14px; line-height: 20px; word-break: break-all;">
                <a href="${url}" style="color: #3b82f6; text-decoration: underline;">${url}</a>
              </p>

              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;" />

              <p style="margin: 0; color: #9ca3af; font-size: 13px; line-height: 18px;">
                If you didn't request this email, you can safely ignore it. This sign-in link was requested for <strong>${email}</strong>.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 24px 40px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 8px; color: #6b7280; font-size: 12px; line-height: 16px;">
                © ${new Date().getFullYear()} ${host}. All rights reserved.
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px; line-height: 16px;">
                Sent by ${host}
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
  return `Sign in to ${host}\n\n${url}\n\n`;
}
