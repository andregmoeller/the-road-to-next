import { beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/utils/crypto";
import { generateEmailVerificationCode } from "./generate-email-verification-code";

const EMAIL = "test@example.com";
const LIFETIME_MS = 15 * 60 * 1000;

const createUser = () =>
  prisma.user.create({
    data: { username: "test", email: EMAIL, passwordHash: "unused" },
  });

const findToken = (userId: string) =>
  prisma.emailVerificationToken.findUniqueOrThrow({ where: { userId } });

describe("generateEmailVerificationCode", () => {
  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  it("stores a token for the returned code", async () => {
    const user = await createUser();

    const before = Date.now();
    const code = await generateEmailVerificationCode(user.id, EMAIL);
    const after = Date.now();

    const token = await findToken(user.id);
    expect(code).toMatch(/^[A-Z]{8}$/);
    expect(token.codeHash).toBe(hashToken(code));
    expect(token.email).toBe(EMAIL);
    expect(token.attempts).toBe(0);
    expect(token.createdAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(token.createdAt.getTime()).toBeLessThanOrEqual(after);
    expect(token.expiresAt.getTime()).toBeGreaterThanOrEqual(
      before + LIFETIME_MS
    );
    expect(token.expiresAt.getTime()).toBeLessThanOrEqual(after + LIFETIME_MS);
  });

  it("replaces every field of an existing token", async () => {
    const user = await createUser();
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        email: "old@example.com",
        codeHash: "old",
        attempts: 3,
        createdAt: new Date(Date.now() - 10 * 60 * 1000),
        expiresAt: new Date(Date.now() - 5 * 60 * 1000),
      },
    });

    const before = Date.now();
    const code = await generateEmailVerificationCode(user.id, EMAIL);

    const token = await findToken(user.id);
    expect(await prisma.emailVerificationToken.count()).toBe(1);
    expect(token.codeHash).toBe(hashToken(code));
    expect(token.email).toBe(EMAIL);
    expect(token.attempts).toBe(0);
    expect(token.createdAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(token.expiresAt.getTime()).toBeGreaterThan(before);
  });
});
