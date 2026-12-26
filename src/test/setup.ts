import { beforeEach } from "vitest";
import { prisma } from "@/lib/prisma";

if (!process.env.DATABASE_URL?.includes("localhost:5433")) {
  throw new Error("Tests must run against the local test database.");
}

beforeEach(async () => {
  await prisma.user.deleteMany();
});
