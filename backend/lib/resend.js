const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY || "");
const fromEmail = process.env.RESEND_FROM_EMAIL || "orders@canvasbundi.in";

async function sendOtpEmail(to, otp, expiryMinutes, name) {
  if (!process.env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not set — OTP email skipped");
    throw new Error("Email service is not configured. Set RESEND_API_KEY on Render.");
  }

  const result = await resend.emails.send({
    from: fromEmail,
    to,
    subject: `${otp} — Your OnCanvas verification code`,
    html: `
      <div style="font-family:Georgia,serif;max-width:480px;margin:0 auto;padding:24px;color:#4A2511">
        <h2 style="font-weight:400;margin:0 0 16px">Verify your email</h2>
        <p style="margin:0 0 12px;font-size:15px;line-height:1.6">Hi ${name || "there"},</p>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6">Use this code to complete your OnCanvas registration:</p>
        <p style="font-size:32px;letter-spacing:8px;font-weight:700;margin:0 0 20px">${otp}</p>
        <p style="margin:0;font-size:13px;color:#7a5c4a">Expires in ${expiryMinutes} minutes.</p>
      </div>
    `,
  });

  if (result.error) {
    console.error("Resend OTP error:", result.error);
    throw new Error(result.error.message || "Could not send verification email");
  }

  return result;
}

module.exports = { sendOtpEmail };
