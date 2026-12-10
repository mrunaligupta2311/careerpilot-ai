import nodemailer from "nodemailer";

const requiredEnv = [
  "SMTP_HOST",
  "SMTP_PORT",
  "SMTP_USER",
  "SMTP_PASS",
  "SMTP_FROM_EMAIL",
] as const;

function getEmailConfig() {
  const missing = requiredEnv.filter((key) => !process.env[key]);

  if (missing.length) {
    throw new Error(`Missing SMTP configuration: ${missing.join(", ")}`);
  }

  return {
    host: process.env.SMTP_HOST!,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    auth: {
      user: process.env.SMTP_USER!,
      pass: process.env.SMTP_PASS!,
    },
  };
}

const transporter = nodemailer.createTransport(getEmailConfig());

export async function verifyEmailTransport() {
  await transporter.verify();
  return true;
}

export async function sendOtpEmail(
  email: string,
  otp: string,
  purpose: "VERIFY_EMAIL" | "RESET_PASSWORD"
) {
  const isVerification = purpose === "VERIFY_EMAIL";

  await transporter.sendMail({
    from: {
      name: "CareerPilot AI",
      address: process.env.SMTP_FROM_EMAIL!,
    },
    to: email,
    subject: isVerification
      ? "Verify your CareerPilot AI account"
      : "Reset your CareerPilot AI password",
    text: `Your CareerPilot AI verification code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#171923">
        <h2>CareerPilot AI</h2>
        <p>${isVerification ? "Use this code to verify your email address." : "Use this code to reset your password."}</p>
        <div style="font-size:32px;font-weight:bold;letter-spacing:10px;padding:20px;background:#f2f4f8;text-align:center;border-radius:10px">${otp}</div>
        <p>This code expires in <strong>10 minutes</strong>.</p>
        <p>If you did not request this, you can safely ignore this email.</p>
      </div>
    `,
  });
}
