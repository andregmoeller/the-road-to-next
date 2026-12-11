import { encodeBase32LowerCaseNoPadding } from "@oslojs/encoding";
import { createHash, randomInt } from "node:crypto";

export const generateRandomCode = () => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return Array.from(
    { length: 8 },
    () => alphabet[randomInt(alphabet.length)]
  ).join("");
};

export const generateRandomToken = () => {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return encodeBase32LowerCaseNoPadding(bytes);
};

export const hashToken = (token: string) => {
  return createHash("sha256").update(token).digest("hex");
};
