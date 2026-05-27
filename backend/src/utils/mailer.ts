import nodemailer from 'nodemailer';
import { env } from '../config/env';

export async function sendPasswordResetEmail(toEmail: string, rawToken: string): Promise<void> {
  const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${rawToken}`;

  if (!env.SMTP_HOST) {
    console.warn(`[DEV] Password reset link for ${toEmail}: ${resetUrl}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: toEmail,
    subject: 'Password Reset',
    text: `Reset your password here (expires in 1 hour):\n${resetUrl}`,
    html: `<p>Reset your password <a href="${resetUrl}">here</a> (expires in 1 hour).</p>`,
  });
}
