import { prisma } from "@/lib/prisma";
import { generateRandomCode, hashToken } from "@/utils/crypto";

const EMAIL_VERIFICATION_TOKEN_LIFETIME_MS = 1000 * 60 * 15; // 15 minutes

export const generateEmailVerificationCode = async (
  userId: string,
  email: string
) => {
  const code = generateRandomCode();
  const data = {
    email,
    codeHash: hashToken(code),
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + EMAIL_VERIFICATION_TOKEN_LIFETIME_MS),
  };

  await prisma.emailVerificationToken.upsert({
    where: { userId },
    update: { ...data, attempts: 0 },
    create: { ...data, userId },
  });

  return code;
};
