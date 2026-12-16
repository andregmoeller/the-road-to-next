import { prisma } from "@/lib/prisma";
import { hashToken } from "@/utils/crypto";

const MAX_ATTEMPTS = 5;

export const validateEmailVerificationCode = async (
  userId: string,
  email: string,
  code: string
) => {
  const [emailVerificationToken] =
    await prisma.emailVerificationToken.updateManyAndReturn({
      where: { userId, attempts: { lt: MAX_ATTEMPTS } },
      data: { attempts: { increment: 1 } },
    });

  if (
    !emailVerificationToken ||
    emailVerificationToken.codeHash !== hashToken(code)
  ) {
    return false;
  }

  await prisma.emailVerificationToken.delete({
    where: {
      id: emailVerificationToken.id,
    },
  });

  const isExpired = Date.now() > emailVerificationToken.expiresAt.getTime();
  if (isExpired) {
    return false;
  }

  if (emailVerificationToken.email !== email) {
    return false;
  }

  return true;
};
