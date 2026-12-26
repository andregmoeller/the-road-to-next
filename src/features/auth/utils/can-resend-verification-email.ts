import { differenceInSeconds } from "date-fns";
import { prisma } from "@/lib/prisma";

export const canResendVerificationEmail = async (userId: string) => {
  const databaseCode = await prisma.emailVerificationToken.findUnique({
    where: {
      userId,
    },
  });

  if (!databaseCode) {
    return true;
  }

  const diff = differenceInSeconds(new Date(), databaseCode.createdAt);

  return diff > 60;
};
