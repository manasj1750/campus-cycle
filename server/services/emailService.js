import nodemailer from "nodemailer";

/**
 * Configure Nodemailer Transporter
 */
const getTransporter = () => {
  // Option 1: Custom SMTP configuration (e.g. Brevo, Mailgun, Amazon SES)
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      },
      connectionTimeout: 10000,
      greetingTimeout: 5000,
      socketTimeout: 10000
    });
  }

  // Option 2: Gmail service with Google App Password (e.g. campuscyclesrc@gmail.com)
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER.trim(),
        pass: process.env.EMAIL_PASS.replace(/\s+/g, "").trim()
      },
      connectionTimeout: 10000,
      greetingTimeout: 5000,
      socketTimeout: 10000
    });
  }

  return null;
};

const buildEmailLayout = ({ title, subtitle, greeting, bodyHtml }) => `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #1e293b; }
      .container { max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 24px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05); }
      .header { background: linear-gradient(135deg, #059669, #0d9488); padding: 32px 24px; text-align: center; color: #ffffff; }
      .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
      .header p { margin: 6px 0 0; font-size: 13px; opacity: 0.9; }
      .content { padding: 32px 28px; text-align: center; }
      .greeting { font-size: 16px; font-weight: 600; color: #0f172a; margin-bottom: 12px; }
      .desc { font-size: 14px; color: #64748b; line-height: 1.6; margin-bottom: 24px; }
      .code-box { background: #f0fdf4; border: 2px dashed #10b981; border-radius: 16px; padding: 18px 24px; display: inline-block; margin: 0 auto 20px; }
      .code { font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #047857; font-family: monospace; }
      .expiry { font-size: 12px; color: #94a3b8; margin-top: 4px; }
      .btn { display: inline-block; background: #059669; color: #ffffff !important; text-decoration: none; font-weight: 700; font-size: 14px; padding: 14px 28px; border-radius: 12px; margin: 6px 0 22px; }
      .footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px; text-align: center; font-size: 11px; color: #94a3b8; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h1>CampusCycle</h1>
        <p>${subtitle || "Asian School of Business • Campus Second-Hand Marketplace"}</p>
      </div>
      <div class="content">
        <div class="greeting">${greeting}</div>
        ${bodyHtml}
      </div>
      <div class="footer">
        &copy; ${new Date().getFullYear()} CampusCycle. Built for Asian School of Business.
      </div>
    </div>
  </body>
  </html>
`;

const sendCampusEmail = async ({ to, subject, html, logTag }) => {
  const transporter = getTransporter();
  const senderEmail = process.env.EMAIL_USER
    ? process.env.EMAIL_USER.trim()
    : (process.env.SMTP_USER || "noreply@campuscycle.edu");

  if (!transporter) {
    console.error("[EMAIL ERROR] No email transporter configured. EMAIL_USER and EMAIL_PASS must be set in environment variables.");
    return {
      success: false,
      sent: false,
      error: "Email delivery service is not configured yet on the server. Please set EMAIL_USER and EMAIL_PASS in your Vercel Environment Variables."
    };
  }

  try {
    const info = await transporter.sendMail({
      from: `"CampusCycle" <${senderEmail}>`,
      to,
      subject,
      html
    });

    console.log(`[EMAIL DISPATCH] ${logTag} sent to ${to} (MessageId: ${info.messageId})`);
    return { success: true, sent: true };
  } catch (error) {
    console.error(`[EMAIL DISPATCH ERROR] Failed sending ${logTag} to ${to}:`, error.message);

    let friendlyError = error.message;
    if (error.message.includes("BadCredentials") || error.message.includes("535")) {
      friendlyError = "Gmail authentication rejected (535 BadCredentials). You must use a 16-character Google App Password (not your regular Gmail login password). Generate one at https://myaccount.google.com/apppasswords and update EMAIL_PASS in Vercel.";
    }

    return { success: false, sent: false, error: friendlyError };
  }
};

/**
 * Send a verification code to a user's email address
 */
export const sendVerificationEmail = async ({ to, name, code }) => {
  console.log(`[VERIFICATION CODE GENERATED] For ${to}: ${code}`);

  const html = buildEmailLayout({
    title: "CampusCycle Verification Code",
    greeting: `Hello ${name ? name.trim() : "Student"},`,
    bodyHtml: `
      <p class="desc">
        Thank you for registering on CampusCycle! Please use the 6-digit verification code below to confirm your email and complete your account creation.
      </p>
      <div class="code-box">
        <div class="code">${code}</div>
        <div class="expiry">Expires in 10 minutes</div>
      </div>
      <p class="desc" style="font-size: 12px; color: #94a3b8; margin-bottom: 0;">
        If you did not request this verification code, please ignore this email.
      </p>
    `
  });

  return sendCampusEmail({
    to,
    subject: `Your CampusCycle Verification Code: ${code}`,
    html,
    logTag: "Verification code"
  });
};

/**
 * Send a password reset link and 6-digit reset code to a registered user
 */
export const sendPasswordResetEmail = async ({ to, name, code, resetUrl }) => {
  console.log(`[PASSWORD RESET GENERATED] For ${to}: ${code}`);

  const html = buildEmailLayout({
    title: "Reset Your CampusCycle Password",
    greeting: `Hello ${name ? name.trim() : "Campus Member"},`,
    bodyHtml: `
      <p class="desc">
        We received a request to reset your CampusCycle password. Click the button below or enter the 6-digit reset code on the password reset page.
      </p>
      <div>
        <a href="${resetUrl}" class="btn">Reset My Password</a>
      </div>
      <p class="desc" style="font-size: 12px; margin-bottom: 12px;">
        Or enter this 6-digit reset code:
      </p>
      <div class="code-box">
        <div class="code">${code}</div>
        <div class="expiry">Expires in 15 minutes</div>
      </div>
      <p class="desc" style="font-size: 12px; color: #94a3b8; margin-bottom: 0;">
        If you did not request a password reset, you can safely ignore this email—your password will remain unchanged.
      </p>
    `
  });

  return sendCampusEmail({
    to,
    subject: `Reset Your CampusCycle Password (Code: ${code})`,
    html,
    logTag: "Password reset email"
  });
};
