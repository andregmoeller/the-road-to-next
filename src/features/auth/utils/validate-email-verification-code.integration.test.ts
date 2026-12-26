import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/utils/crypto";
import { validateEmailVerificationCode } from "./validate-email-verification-code";

const EMAIL = "test@example.com";
const CODE = "ABCDEFGH";

const createUserWithToken = async (expiresAt: Date, email = EMAIL) => {
  const user = await prisma.user.create({
    data: { username: "test", email: EMAIL, passwordHash: "unused" },
  });

  await prisma.emailVerificationToken.create({
    data: { userId: user.id, email, codeHash: hashToken(CODE), expiresAt },
  });

  return user;
};

const inMinutes = (minutes: number) =>
  new Date(Date.now() + minutes * 60 * 1000);

const countTokens = () => prisma.emailVerificationToken.count();

describe("validateEmailVerificationCode", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  it("accepts the correct code and consumes the token", async () => {
    const user = await createUserWithToken(inMinutes(15));

    expect(await validateEmailVerificationCode(user.id, EMAIL, CODE)).toBe(
      true
    );
    expect(await countTokens()).toBe(0);
  });

  it("rejects a wrong code and keeps the token", async () => {
    const user = await createUserWithToken(inMinutes(15));

    expect(
      await validateEmailVerificationCode(user.id, EMAIL, "XXXXXXXX")
    ).toBe(false);
    expect(await countTokens()).toBe(1);
  });

  it("accepts the correct code on the fifth attempt", async () => {
    const user = await createUserWithToken(inMinutes(15));

    for (let i = 0; i < 4; i++) {
      await validateEmailVerificationCode(user.id, EMAIL, "XXXXXXXX");
    }

    expect(await validateEmailVerificationCode(user.id, EMAIL, CODE)).toBe(
      true
    );
  });

  it("rejects the correct code after five failed attempts", async () => {
    const user = await createUserWithToken(inMinutes(15));

    for (let i = 0; i < 5; i++) {
      await validateEmailVerificationCode(user.id, EMAIL, "XXXXXXXX");
    }

    expect(await validateEmailVerificationCode(user.id, EMAIL, CODE)).toBe(
      false
    );
  });

  it("rejects an expired code and consumes the token", async () => {
    const user = await createUserWithToken(inMinutes(-1));

    expect(await validateEmailVerificationCode(user.id, EMAIL, CODE)).toBe(
      false
    );
    expect(await countTokens()).toBe(0);
  });

  it("rejects a code that was issued for another address", async () => {
    const user = await createUserWithToken(inMinutes(15), "old@example.com");

    expect(await validateEmailVerificationCode(user.id, EMAIL, CODE)).toBe(
      false
    );
  });

  it("rejects a code when the user has no token", async () => {
    const user = await prisma.user.create({
      data: { username: "test", email: EMAIL, passwordHash: "unused" },
    });

    expect(await validateEmailVerificationCode(user.id, EMAIL, CODE)).toBe(
      false
    );
  });
});
