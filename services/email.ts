import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string,
): Promise<{ ok: boolean; devLink?: string }> {
  const subject = "Reset your TripWayz password";
  const html = `
    <p>You requested a password reset.</p>
    <p><a href="${resetUrl}">Click here to reset your password</a></p>
    <p>If you did not request this, you can ignore this email.</p>
  `;

  if (!resend) {
    console.info("[TripWayz] Password reset link (no RESEND_API_KEY):", resetUrl);
    return { ok: true, devLink: resetUrl };
  }

  const from = process.env.EMAIL_FROM ?? "TripWayz <onboarding@resend.dev>";
  await resend.emails.send({ from, to, subject, html });
  return { ok: true };
}
