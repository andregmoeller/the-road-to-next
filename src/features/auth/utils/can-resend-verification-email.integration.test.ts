import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { canResendVerificationEmail } from "./can-resend-verification-email";

const createUser = () =>
  prisma.user.create({
    data: {
      username: "test",
      email: "test@example.com",
      passwordHash: "unused",
    },
  });

const createUserWithToken = async (secondsAgo: number) => {
  const user = await createUser();

  await prisma.emailVerificationToken.create({
    data: {
      userId: user.id,
      email: user.email,
      codeHash: "unused",
      createdAt: new Date(Date.now() - secondsAgo * 1000),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });

  return user;
};

describe("canResendVerificationEmail", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  it("allows a resend when the user has no token", async () => {
    const user = await createUser();

    expect(await canResendVerificationEmail(user.id)).toBe(true);
  });

  it.each([0, 50])(
    "blocks a resend %i seconds after the last code",
    async (secondsAgo) => {
      const user = await createUserWithToken(secondsAgo);

      expect(await canResendVerificationEmail(user.id)).toBe(false);
    }
  );

  it.each([70, 120])(
    "allows a resend %i seconds after the last code",
    async (secondsAgo) => {
      const user = await createUserWithToken(secondsAgo);

      expect(await canResendVerificationEmail(user.id)).toBe(true);
    }
  );
});
