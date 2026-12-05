const nodemailer = require("nodemailer");

/**
 * Escapes HTML special characters to prevent markup injection in email templates.
 */
const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * Creates a Nodemailer transporter from environment SMTP configuration.
 * Supports Gmail SMTP or any standard SMTP provider configured in Server/.env.
 */
const createTransporter = () => {
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = parseInt(process.env.SMTP_PORT, 10) || 587;
  const user = (process.env.SMTP_USER || "").trim();
  const rawPass = (process.env.SMTP_PASS || "").trim();
  const pass = host.includes("gmail.com") ? rawPass.replace(/\s+/g, "") : rawPass;
  const fromEmail = (process.env.SMTP_FROM_EMAIL || user).trim();

  if (
    !user ||
    !pass ||
    user === "your_email@gmail.com" ||
    pass === "your_gmail_app_password"
  ) {
    throw new Error(
      "SMTP credentials are not configured. Set valid SMTP_USER and SMTP_PASS values in Server/.env."
    );
  }

  if (host.includes("gmail.com") && fromEmail.toLowerCase() !== user.toLowerCase()) {
    console.warn(
      `[LMS][Email] Warning: SMTP_FROM_EMAIL (${fromEmail}) differs from authenticated Gmail SMTP_USER (${user}). Gmail may reject or rewrite the sender address.`
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
};

/**
 * Verifies the configured SMTP transporter connection and credentials.
 */
const verifyEmailConnection = async (customTransporter = null) => {
  const host = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = parseInt(process.env.SMTP_PORT, 10) || 587;
  const user = (process.env.SMTP_USER || "").trim();

  try {
    const transporter = customTransporter || createTransporter();
    if (typeof transporter.verify === "function") {
      await transporter.verify();
    }
    console.log(
      `[LMS][Email] SMTP connection verified successfully (host: ${host}, port: ${port}, user: ${user})`
    );
    return { verified: true };
  } catch (err) {
    console.error(
      `[LMS][Email] SMTP connection verification failed (host: ${host}, port: ${port}, user: ${user || "unset"}):`,
      {
        code: err.code || "UNKNOWN",
        responseCode: err.responseCode || null,
        command: err.command || null,
        response: err.response || null,
        message: err.message,
      }
    );
    return { verified: false, error: err };
  }
};

/**
 * Builds the professional HTML and plain-text welcome confirmation email
 * matching LIBRARIA's navy, gold, burgundy, and parchment theme.
 */
const buildRegistrationEmailContent = ({ username, email, loginUrl }) => {
  const safeName = escapeHtml(username);
  const safeEmail = escapeHtml(email);
  const safeLoginUrl = escapeHtml(loginUrl);
  const currentYear = new Date().getFullYear();

  const subject = "Welcome to LIBRARIA — Your Library Membership is Confirmed";

  const text = [
    `Welcome to LIBRARIA, ${username}!`,
    "",
    "Your reader account has been successfully created and your library membership is now active.",
    "",
    "Account & Membership Details:",
    `- Member Name: ${username}`,
    `- Registered Email: ${email}`,
    "- Membership Type: Reader Membership (Borrower)",
    "- Account Status: Active",
    "",
    `Sign in to explore the catalog and manage your loans: ${loginUrl}`,
    "",
    "If you did not create this account, please disregard this message.",
    `© ${currentYear} LIBRARIA Library Management System`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to LIBRARIA</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F5EE;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#172033;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F5EE;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFDF9;border:1px solid #EFE9DC;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(23,32,51,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#172033;padding:28px 32px;border-bottom:4px solid #C9A227;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display:inline-block;background-color:#C9A227;color:#172033;font-weight:800;font-size:14px;padding:6px 10px;border-radius:8px;letter-spacing:0.5px;vertical-align:middle;">
                      LIBRARIA
                    </span>
                    <div style="color:#C9A227;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin-top:8px;">
                      Digital Archive &amp; Reader Portal
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;background-color:#FDF2F4;color:#6E2638;border:1px solid #F8D1D7;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:5px 12px;border-radius:999px;margin-bottom:16px;">
                Library Membership Confirmed
              </div>

              <h1 style="margin:0 0 12px 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:#172033;">
                Welcome to LIBRARIA, ${safeName}!
              </h1>

              <p style="margin:0 0 18px 0;font-size:15px;line-height:1.6;color:#475569;">
                Thank you for registering with <strong style="color:#172033;">LIBRARIA</strong>. Your account has been successfully created, and your <strong style="color:#6E2638;">Reader Membership</strong> is now active. You can browse our collection, borrow volumes, and track your reading activity online.
              </p>

              <!-- Account Details Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF7F0;border:1px solid #E5DEC9;border-radius:12px;margin:20px 0 24px 0;">
                <tr>
                  <td style="padding:20px 24px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#6E2638;margin-bottom:12px;">
                      Membership Summary
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;color:#172033;">
                      <tr>
                        <td style="padding:6px 0;color:#64748B;width:42%;">Member Name</td>
                        <td style="padding:6px 0;font-weight:600;color:#172033;">${safeName}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#64748B;border-top:1px solid #EFE9DC;">Registered Email</td>
                        <td style="padding:6px 0;font-weight:600;color:#172033;border-top:1px solid #EFE9DC;">${safeEmail}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#64748B;border-top:1px solid #EFE9DC;">Membership Tier</td>
                        <td style="padding:6px 0;font-weight:600;color:#2F6B4F;border-top:1px solid #EFE9DC;">Active Reader Membership</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#64748B;border-top:1px solid #EFE9DC;">Account Status</td>
                        <td style="padding:6px 0;font-weight:600;color:#172033;border-top:1px solid #EFE9DC;">Verified &amp; Ready to Borrow</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:24px 0 18px 0;">
                <tr>
                  <td align="center" style="border-radius:10px;background-color:#6E2638;">
                    <a href="${safeLoginUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 28px;font-size:14px;font-weight:700;color:#FFFDF9;text-decoration:none;border-radius:10px;">
                      Sign In to Your Library Account &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:12px;line-height:1.6;color:#64748B;">
                If the button above doesn't work, copy and paste this link into your browser:<br />
                <a href="${safeLoginUrl}" style="color:#6E2638;word-break:break-all;">${safeLoginUrl}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FAF7F0;padding:20px 32px;border-top:1px solid #EFE9DC;text-align:center;">
              <p style="margin:0 0 4px 0;font-size:12px;color:#64748B;">
                This is an automated confirmation email from LIBRARIA Library Management System.
              </p>
              <p style="margin:0;font-size:11px;color:#94A3B8;">
                &copy; ${currentYear} LIBRARIA. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
};

/**
 * Builds the professional HTML and plain-text goodbye email
 * sent when an administrator permanently closes a member's account.
 */
const buildGoodbyeEmailContent = ({ username, signupUrl }) => {
  const safeName = escapeHtml(username);
  const safeSignupUrl = escapeHtml(signupUrl);
  const currentYear = new Date().getFullYear();

  const subject = "Thank You for Being a Part of LIBRARIA ❤️";

  const text = [
    `Dear ${username},`,
    "",
    "Thank you for being a valued member of LIBRARIA!",
    "",
    "We truly appreciate the time you spent with our library. It was our pleasure to be a part of your reading journey.",
    "",
    "Your library membership has now been permanently closed by the library administration.",
    "",
    "Although your membership has ended, you are always welcome to return and register again whenever you wish.",
    "",
    "We'd Love to Hear From You!",
    "Your experience matters to us.",
    "We would really appreciate it if you could share your experience with LIBRARIA.",
    "- What did you enjoy about our library?",
    "- What could we improve?",
    "- Would you recommend LIBRARIA to others?",
    "",
    "Thank you once again for being with us.",
    "",
    "Warm Regards,",
    "LIBRARIA Library Management Team",
    "",
    `Register again anytime: ${signupUrl}`,
    `© ${currentYear} LIBRARIA Library Management System`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thank You for Being a Part of LIBRARIA</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F5EE;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#172033;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F5EE;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFDF9;border:1px solid #EFE9DC;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(23,32,51,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#172033;padding:28px 32px;border-bottom:4px solid #C9A227;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display:inline-block;background-color:#C9A227;color:#172033;font-weight:800;font-size:14px;padding:6px 10px;border-radius:8px;letter-spacing:0.5px;vertical-align:middle;">
                      LIBRARIA
                    </span>
                    <div style="color:#C9A227;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin-top:8px;">
                      Digital Archive &amp; Reader Portal
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;background-color:#FCF9EE;color:#8C6618;border:1px solid #EFE0AA;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:5px 12px;border-radius:999px;margin-bottom:16px;">
                Membership Closed
              </div>

              <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#172033;">
                Dear ${safeName},
              </h1>

              <p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:#172033;font-weight:600;">
                Thank you for being a valued member of LIBRARIA!
              </p>

              <p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:#475569;">
                We truly appreciate the time you spent with our library. It was our pleasure to be a part of your reading journey.
              </p>

              <p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:#475569;">
                Your library membership has now been <strong style="color:#172033;">permanently closed</strong> by the library administration.
              </p>

              <p style="margin:0 0 22px 0;font-size:15px;line-height:1.65;color:#475569;">
                Although your membership has ended, you are always welcome to return and register again whenever you wish.
              </p>

              <!-- Feedback Section -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF7F0;border:1px solid #E5DEC9;border-left:4px solid #C9A227;border-radius:12px;margin:20px 0 24px 0;">
                <tr>
                  <td style="padding:20px 24px;">
                    <h2 style="margin:0 0 8px 0;font-family:Georgia,'Times New Roman',serif;font-size:18px;color:#172033;">
                      We'd Love to Hear From You!
                    </h2>
                    <p style="margin:0 0 6px 0;font-size:14px;font-weight:600;color:#172033;">
                      Your experience matters to us.
                    </p>
                    <p style="margin:0 0 12px 0;font-size:14px;line-height:1.6;color:#475569;">
                      We would really appreciate it if you could share your experience with LIBRARIA.
                    </p>
                    <ul style="margin:0;padding-left:20px;font-size:14px;line-height:1.75;color:#334155;">
                      <li>What did you enjoy about our library?</li>
                      <li>What could we improve?</li>
                      <li>Would you recommend LIBRARIA to others?</li>
                    </ul>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#475569;">
                Thank you once again for being with us.
              </p>

              <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#172033;">
                Warm Regards,<br />
                <strong style="color:#172033;">LIBRARIA Library Management Team</strong>
              </p>

              <!-- Optional Return CTA -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="border-radius:10px;background-color:#172033;">
                    <a href="${safeSignupUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 24px;font-size:13px;font-weight:700;color:#FFFDF9;text-decoration:none;border-radius:10px;border-bottom:2px solid #C9A227;">
                      Return &amp; Register Anytime &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FAF7F0;padding:20px 32px;border-top:1px solid #EFE9DC;text-align:center;">
              <p style="margin:0 0 4px 0;font-size:12px;color:#64748B;">
                This is an automated notice from LIBRARIA Library Management System.
              </p>
              <p style="margin:0;font-size:11px;color:#94A3B8;">
                &copy; ${currentYear} LIBRARIA. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
};

/**
 * Builds the professional HTML and plain-text 6-digit OTP email
 * matching LIBRARIA's navy, gold, and parchment theme.
 */
const buildPasswordOtpEmailContent = ({ username, otp }) => {
  const safeName = escapeHtml(username);
  const safeOtp = escapeHtml(otp);
  const currentYear = new Date().getFullYear();

  const subject = "Your LIBRARIA Password Reset Verification OTP";

  const text = [
    `Hello ${username},`,
    "",
    "We received a request to reset the password for your LIBRARIA account.",
    "",
    `Your 6-digit verification OTP is: ${otp}`,
    "",
    "This OTP will expire in 5 minutes and can only be used once.",
    "Enter this code on the LIBRARIA Forgot Password page to verify your identity and choose a new password.",
    "",
    "If you did not request a password reset, you can safely ignore this email. Your account will remain secure.",
    "",
    "Regards,",
    "LIBRARIA Library Management Team.",
    "",
    `© ${currentYear} LIBRARIA Library Management System`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your LIBRARIA Password Reset Verification OTP</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F5EE;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#172033;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F5EE;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFDF9;border:1px solid #EFE9DC;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(23,32,51,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#172033;padding:28px 32px;border-bottom:4px solid #C9A227;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display:inline-block;background-color:#C9A227;color:#172033;font-weight:800;font-size:14px;padding:6px 10px;border-radius:8px;letter-spacing:0.5px;vertical-align:middle;">
                      LIBRARIA
                    </span>
                    <div style="color:#C9A227;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin-top:8px;">
                      Account Security &amp; OTP Verification
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;background-color:#FCF9EE;color:#8C6618;border:1px solid #EFE0AA;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:5px 12px;border-radius:999px;margin-bottom:16px;">
                6-Digit Verification Code
              </div>

              <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#172033;">
                Hello ${safeName},
              </h1>

              <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#475569;">
                We received a request to reset the password associated with your <strong style="color:#172033;">LIBRARIA</strong> account. Enter the verification code below on the website to proceed:
              </p>

              <!-- OTP Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#172033;border:2px solid #C9A227;border-radius:14px;margin:22px 0;">
                <tr>
                  <td align="center" style="padding:24px 20px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#C9A227;margin-bottom:8px;">
                      One-Time Password (OTP)
                    </div>
                    <div style="font-family:'Courier New',Courier,monospace;font-size:36px;font-weight:800;letter-spacing:10px;color:#FFFDF9;">
                      ${safeOtp}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Expiry Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF7F0;border:1px solid #E5DEC9;border-left:4px solid #6E2638;border-radius:10px;margin:20px 0 22px 0;">
                <tr>
                  <td style="padding:14px 18px;font-size:13px;line-height:1.6;color:#172033;">
                    <strong>Important:</strong> This OTP will expire in <strong>5 minutes</strong> and can only be used <strong>once</strong>. Never share this code with anyone.
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#475569;">
                If you did not request a password reset, you can safely ignore this email. Your account will remain secure.
              </p>

              <p style="margin:0;font-size:14px;line-height:1.6;color:#172033;">
                Regards,<br />
                <strong>LIBRARIA Library Management Team.</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FAF7F0;padding:20px 32px;border-top:1px solid #EFE9DC;text-align:center;">
              <p style="margin:0 0 4px 0;font-size:12px;color:#64748B;">
                This is an automated security email from LIBRARIA Library Management System.
              </p>
              <p style="margin:0;font-size:11px;color:#94A3B8;">
                &copy; ${currentYear} LIBRARIA. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
};

/**
 * Builds the professional HTML and plain-text password change confirmation email
 * matching LIBRARIA's navy, gold, and parchment theme.
 */
const buildPasswordChangedEmailContent = ({ username }) => {
  const safeName = escapeHtml(username);
  const currentYear = new Date().getFullYear();

  const subject = "Your LIBRARIA Password Has Been Changed Successfully!";

  const text = [
    `Hello ${username},`,
    "",
    "Your LIBRARIA account password has been successfully changed.",
    "",
    "Your account is now secured with your new password.",
    "",
    "If you did not make this change, please contact our library administration immediately.",
    "",
    "Thank you for being a part of LIBRARIA.",
    "",
    "Regards,",
    "LIBRARIA Library Management Team.",
    "",
    `© ${currentYear} LIBRARIA Library Management System`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your LIBRARIA Password Has Been Changed Successfully!</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F5EE;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#172033;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F5EE;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFDF9;border:1px solid #EFE9DC;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(23,32,51,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#172033;padding:28px 32px;border-bottom:4px solid #C9A227;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td>
                    <span style="display:inline-block;background-color:#C9A227;color:#172033;font-weight:800;font-size:14px;padding:6px 10px;border-radius:8px;letter-spacing:0.5px;vertical-align:middle;">
                      LIBRARIA
                    </span>
                    <div style="color:#C9A227;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin-top:8px;">
                      Account Security Confirmation
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;background-color:#F1F8F4;color:#204B37;border:1px solid #DEEFE4;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:5px 12px;border-radius:999px;margin-bottom:16px;">
                Password Updated
              </div>

              <h1 style="margin:0 0 14px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#172033;">
                Hello ${safeName},
              </h1>

              <p style="margin:0 0 14px 0;font-size:15px;line-height:1.65;color:#172033;font-weight:600;">
                Your LIBRARIA account password has been successfully changed.
              </p>

              <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#475569;">
                Your account is now secured with your new password.
              </p>

              <!-- Security Notice -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF7F0;border:1px solid #E5DEC9;border-left:4px solid #C9A227;border-radius:10px;margin:20px 0 22px 0;">
                <tr>
                  <td style="padding:14px 18px;font-size:13px;line-height:1.6;color:#172033;">
                    If you did not make this change, please contact our library administration immediately.
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#475569;">
                Thank you for being a part of LIBRARIA.
              </p>

              <p style="margin:0;font-size:14px;line-height:1.6;color:#172033;">
                Regards,<br />
                <strong>LIBRARIA Library Management Team.</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FAF7F0;padding:20px 32px;border-top:1px solid #EFE9DC;text-align:center;">
              <p style="margin:0 0 4px 0;font-size:12px;color:#64748B;">
                This is an automated security confirmation from LIBRARIA Library Management System.
              </p>
              <p style="margin:0;font-size:11px;color:#94A3B8;">
                &copy; ${currentYear} LIBRARIA. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
};

/**
 * Builds the professional HTML and plain-text demo payment confirmation email
 * matching LIBRARIA's navy, gold, and parchment theme.
 */
const buildPaymentConfirmationEmailContent = ({
  memberName,
  amount,
  transactionId,
  paymentMethod,
  paymentDate,
  bookTitle,
}) => {
  const safeName = escapeHtml(memberName);
  const safeTxId = escapeHtml(transactionId);
  const safeMethod = escapeHtml(paymentMethod);
  const safeBook = escapeHtml(bookTitle || "Library Volume");
  const formattedDate = new Date(paymentDate).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const currentYear = new Date().getFullYear();

  const subject = "LIBRARIA – Payment Confirmation";

  const text = [
    `Hello ${memberName},`,
    "",
    "Thank you for settling your library fine with LIBRARIA!",
    "",
    "DEMO TRANSACTION NOTICE: This was a simulated DEMO PAYMENT for academic/project demonstration. No real money was transferred.",
    "",
    "Payment Details:",
    `- Member Name: ${memberName}`,
    `- Book Name: ${bookTitle || "Library Volume"}`,
    `- Amount Paid: ₹${amount}`,
    `- Transaction ID: ${transactionId}`,
    `- Payment Method: ${paymentMethod} (Demo)`,
    `- Payment Date: ${formattedDate}`,
    "- Payment Status: SUCCESS (DEMO)",
    "",
    "Thank you for being a valued member of LIBRARIA.",
    "",
    "Regards,",
    "LIBRARIA Library Management Team.",
    `© ${currentYear} LIBRARIA Library Management System`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LIBRARIA – Payment Confirmation</title>
</head>
<body style="margin:0;padding:0;background-color:#F8F5EE;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#172033;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F8F5EE;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFDF9;border:1px solid #EFE9DC;border-radius:16px;overflow:hidden;box-shadow:0 8px 24px rgba(23,32,51,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#172033;padding:28px 32px;border-bottom:4px solid #C9A227;">
              <span style="display:inline-block;background-color:#C9A227;color:#172033;font-weight:800;font-size:14px;padding:6px 10px;border-radius:8px;letter-spacing:0.5px;">
                LIBRARIA
              </span>
              <div style="color:#C9A227;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin-top:8px;">
                Demo Payment Confirmation
              </div>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <div style="display:inline-block;background-color:#F1F8F4;color:#204B37;border:1px solid #DEEFE4;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;padding:5px 12px;border-radius:999px;margin-bottom:16px;">
                Payment Status: SUCCESS (DEMO)
              </div>

              <h1 style="margin:0 0 12px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.3;color:#172033;">
                Thank You, ${safeName}!
              </h1>

              <p style="margin:0 0 16px 0;font-size:15px;line-height:1.65;color:#475569;">
                Your demo fine payment for <strong style="color:#172033;">${safeBook}</strong> has been recorded as <strong style="color:#204B37;">SUCCESS</strong>, and your fine status is now marked as <strong>PAID</strong>.
              </p>

              <!-- Demo Disclaimer -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FCF9EE;border:1px solid #EFE0AA;border-left:4px solid #C9A227;border-radius:10px;margin:16px 0 22px 0;">
                <tr>
                  <td style="padding:12px 16px;font-size:12px;line-height:1.55;color:#8C6618;font-weight:700;">
                    DEMO TRANSACTION &ndash; NO REAL MONEY WAS TRANSFERRED. This receipt is generated by LIBRARIA&apos;s simulated payment system.
                  </td>
                </tr>
              </table>

              <!-- Receipt Table -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#FAF7F0;border:1px solid #E5DEC9;border-radius:12px;margin:16px 0 24px 0;">
                <tr>
                  <td style="padding:20px 24px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#6E2638;margin-bottom:12px;">
                      Transaction Summary
                    </div>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="font-size:14px;color:#172033;">
                      <tr>
                        <td style="padding:6px 0;color:#64748B;width:44%;">Member Name</td>
                        <td style="padding:6px 0;font-weight:600;color:#172033;">${safeName}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#64748B;border-top:1px solid #EFE9DC;">Amount Paid</td>
                        <td style="padding:6px 0;font-weight:700;color:#204B37;border-top:1px solid #EFE9DC;">&#8377;${amount} (Demo)</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#64748B;border-top:1px solid #EFE9DC;">Transaction ID</td>
                        <td style="padding:6px 0;font-family:'Courier New',monospace;font-size:13px;font-weight:700;color:#172033;border-top:1px solid #EFE9DC;">${safeTxId}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#64748B;border-top:1px solid #EFE9DC;">Payment Method</td>
                        <td style="padding:6px 0;font-weight:600;color:#172033;border-top:1px solid #EFE9DC;">${safeMethod} (Demo Mode)</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#64748B;border-top:1px solid #EFE9DC;">Payment Date</td>
                        <td style="padding:6px 0;font-weight:600;color:#172033;border-top:1px solid #EFE9DC;">${escapeHtml(formattedDate)}</td>
                      </tr>
                      <tr>
                        <td style="padding:6px 0;color:#64748B;border-top:1px solid #EFE9DC;">Payment Status</td>
                        <td style="padding:6px 0;font-weight:700;color:#204B37;border-top:1px solid #EFE9DC;">SUCCESS</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 18px 0;font-size:14px;line-height:1.65;color:#475569;">
                Thank you for being a valued member of LIBRARIA. Happy reading!
              </p>

              <p style="margin:0;font-size:14px;line-height:1.6;color:#172033;">
                Regards,<br />
                <strong>LIBRARIA Library Management Team.</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#FAF7F0;padding:20px 32px;border-top:1px solid #EFE9DC;text-align:center;">
              <p style="margin:0 0 4px 0;font-size:12px;color:#64748B;">
                Automated confirmation from LIBRARIA Library Management System (Demo Payment Mode).
              </p>
              <p style="margin:0;font-size:11px;color:#94A3B8;">
                &copy; ${currentYear} LIBRARIA. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { subject, text, html };
};

/**
 * Shared email delivery helper reusing the existing SMTP transporter, verification, and logging.
 */
const deliverEmail = async ({ to, subject, text, html, label }, customTransporter = null) => {
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const fromName = (process.env.SMTP_FROM_NAME || "LIBRARIA Library").trim();
  const fromEmail = (process.env.SMTP_FROM_EMAIL || smtpUser || "no-reply@libraria.local").trim();

  console.log(`[LMS][Email] ${label} email sending started -> Recipient: ${to}`);

  try {
    const transporter = customTransporter || createTransporter();

    if (!customTransporter && typeof transporter.verify === "function") {
      await transporter.verify();
      console.log(
        `[LMS][Email] SMTP connection verified -> Sender: ${fromEmail} | Recipient: ${to}`
      );
    }

    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      text,
      html,
    });

    if (Array.isArray(info?.rejected) && info.rejected.length > 0) {
      throw new Error(
        `SMTP server rejected recipient(s): ${info.rejected.join(", ")}`
      );
    }

    console.log(
      `[LMS][Email] ${label} email successfully accepted by SMTP server -> Recipient: ${to} | MessageId: ${info.messageId} | Accepted: ${JSON.stringify(
        info.accepted || []
      )} | Response: ${info.response || "OK"}`
    );

    return info;
  } catch (err) {
    console.error(
      `[LMS][Email] Failed to send ${label.toLowerCase()} email -> Recipient: ${to}:`,
      {
        code: err.code || "UNKNOWN",
        responseCode: err.responseCode || null,
        command: err.command || null,
        response: err.response || null,
        message: err.message,
      }
    );
    throw err;
  }
};

/**
 * Sends a registration confirmation email to a newly registered library member.
 * Accepts an optional custom transporter (useful for automated testing).
 */
const sendRegistrationConfirmationEmail = async (
  { username, email },
  customTransporter = null
) => {
  const clientBaseUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");
  const loginUrl = `${clientBaseUrl}/login`;

  const { subject, text, html } = buildRegistrationEmailContent({
    username,
    email,
    loginUrl,
  });

  return deliverEmail(
    { to: email, subject, text, html, label: "Registration confirmation" },
    customTransporter
  );
};

/**
 * Sends a goodbye and feedback email to a member whose account was permanently deleted.
 * Accepts an optional custom transporter (useful for automated testing).
 */
const sendMemberGoodbyeEmail = async (
  { username, email },
  customTransporter = null
) => {
  const clientBaseUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/+$/, "");
  const signupUrl = `${clientBaseUrl}/signup`;

  const { subject, text, html } = buildGoodbyeEmailContent({
    username,
    signupUrl,
  });

  return deliverEmail(
    { to: email, subject, text, html, label: "Goodbye" },
    customTransporter
  );
};

/**
 * Sends a 6-digit password reset verification OTP email (5-minute expiry, single-use).
 * Accepts an optional custom transporter (useful for automated testing).
 */
const sendPasswordOtpEmail = async (
  { username, email, otp },
  customTransporter = null
) => {
  const { subject, text, html } = buildPasswordOtpEmailContent({
    username,
    otp,
  });

  return deliverEmail(
    { to: email, subject, text, html, label: "Password reset OTP" },
    customTransporter
  );
};

/**
 * Sends a confirmation email after a user's password has been successfully changed.
 * Accepts an optional custom transporter (useful for automated testing).
 */
const sendPasswordChangedConfirmationEmail = async (
  { username, email },
  customTransporter = null
) => {
  const { subject, text, html } = buildPasswordChangedEmailContent({
    username,
  });

  return deliverEmail(
    { to: email, subject, text, html, label: "Password changed confirmation" },
    customTransporter
  );
};

/**
 * Sends a confirmation email after a successful demo fine payment.
 * Accepts an optional custom transporter (useful for automated testing).
 */
const sendPaymentConfirmationEmail = async (
  { memberName, memberEmail, amount, transactionId, paymentMethod, paymentDate, bookTitle },
  customTransporter = null
) => {
  const { subject, text, html } = buildPaymentConfirmationEmailContent({
    memberName,
    amount,
    transactionId,
    paymentMethod,
    paymentDate,
    bookTitle,
  });

  return deliverEmail(
    { to: memberEmail, subject, text, html, label: "Payment confirmation" },
    customTransporter
  );
};

module.exports = {
  createTransporter,
  verifyEmailConnection,
  buildRegistrationEmailContent,
  buildGoodbyeEmailContent,
  buildPasswordOtpEmailContent,
  buildPasswordChangedEmailContent,
  buildPaymentConfirmationEmailContent,
  sendRegistrationConfirmationEmail,
  sendMemberGoodbyeEmail,
  sendPasswordOtpEmail,
  sendPasswordChangedConfirmationEmail,
  sendPaymentConfirmationEmail,
};
