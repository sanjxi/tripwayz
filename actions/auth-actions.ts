"use server";

import { createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { Role, Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { signupSchema, forgotSchema, resetSchema } from "@/lib/validations/auth";
import { sendPasswordResetEmail } from "@/services/email";
import { rateLimitAuth } from "@/lib/rate-limit";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function flattenFieldErrors(err: import("zod").ZodError) {
  const f = err.flatten();
  return f.fieldErrors as Record<string, string[] | undefined>;
}

function dbUnavailableMessage() {
  return {
    error: {
      _form: [
        "Could not reach the database. On Vercel, set DATABASE_URL (and DIRECT_URL if used), redeploy, then run npm run db:migrate against that database.",
      ],
    },
  } as const;
}

function mapRegisterDbError(e: unknown) {
  console.error("[registerUser]", e);
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === "P2002") {
      return { error: { email: ["An account with this email already exists."] } };
    }
    if (e.code === "P2021" || e.code === "P2022") {
      return {
        error: {
          _form: ["Database tables are missing. Run npm run db:migrate on your production database."],
        },
      };
    }
  }
  return dbUnavailableMessage();
}

export async function registerUser(input: unknown) {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    return { error: flattenFieldErrors(parsed.error) };
  }
  const { name, email, password } = parsed.data;
  const normalized = email.toLowerCase().trim();

  const allowed = await rateLimitAuth(`signup:${normalized}`);
  if (!allowed) return { error: { _form: ["Too many attempts. Try again later."] } };

  try {
    const existing = await prisma.user.findUnique({ where: { email: normalized } });
    if (existing) {
      return { error: { email: ["An account with this email already exists."] } };
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.create({
      data: {
        name,
        email: normalized,
        password: passwordHash,
        role: Role.USER,
      },
    });
  } catch (e) {
    return mapRegisterDbError(e);
  }

  return { success: true as const };
}

export async function requestPasswordReset(input: unknown) {
  const parsed = forgotSchema.safeParse(input);
  if (!parsed.success) {
    return { error: flattenFieldErrors(parsed.error) };
  }
  const email = parsed.data.email.toLowerCase().trim();

  const allowed = await rateLimitAuth(`forgot:${email}`);
  if (!allowed) return { success: true };

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return { success: true };

  const raw = randomBytes(32).toString("hex");
  const tokenHash = hashToken(raw);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash, expiresAt },
  });

  const base =
    process.env.NEXTAUTH_URL ??
    process.env.AUTH_URL ??
    "http://localhost:3000";
  const resetUrl = `${base.replace(/\/$/, "")}/reset-password?token=${raw}`;

  await sendPasswordResetEmail(user.email!, resetUrl);

  return { success: true };
}

export async function resetPassword(input: unknown) {
  const parsed = resetSchema.safeParse(input);
  if (!parsed.success) {
    return { error: flattenFieldErrors(parsed.error) };
  }
  const { token, password } = parsed.data;
  const tokenHash = hashToken(token);

  const allowed = await rateLimitAuth(`reset:${tokenHash.slice(0, 12)}`);
  if (!allowed) return { error: { _form: ["Too many attempts. Try again later."] } };

  const record = await prisma.passwordResetToken.findFirst({
    where: { tokenHash, expiresAt: { gt: new Date() } },
  });
  if (!record) {
    return { error: { token: ["Invalid or expired reset link."] } };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { password: passwordHash },
    }),
    prisma.passwordResetToken.delete({ where: { id: record.id } }),
  ]);

  return { success: true };
}
