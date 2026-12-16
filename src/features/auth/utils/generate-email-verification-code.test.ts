import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { generateEmailVerificationCode } from "./generate-email-verification-code";
import { validateEmailVerificationCode } from "./validate-email-verification-code";

const EMAIL = "test@example.com";

describe("generateEmailVerificationCode", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  it("replaces the existing token and resets the attempts", async () => {
    const user = await prisma.user.create({
      data: { username: "test", email: EMAIL, passwordHash: "unused" },
    });

    const firstCode = await generateEmailVerificationCode(user.id, EMAIL);
    await validateEmailVerificationCode(user.id, EMAIL, "XXXXXXXX");
    const secondCode = await generateEmailVerificationCode(user.id, EMAIL);

    const tokens = await prisma.emailVerificationToken.findMany();
    expect(tokens).toHaveLength(1);
    expect(tokens[0].attempts).toBe(0);

    expect(await validateEmailVerificationCode(user.id, EMAIL, firstCode)).toBe(
      false
    );
    expect(
      await validateEmailVerificationCode(user.id, EMAIL, secondCode)
    ).toBe(true);
  });
});
