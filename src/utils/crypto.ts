import { encodeBase32LowerCaseNoPadding } from "@oslojs/encoding";
import { createHash } from "node:crypto";

export const generateRandomToken = () => {
  const bytes = new Uint8Array(20);
  crypto.getRandomValues(bytes);
  return encodeBase32LowerCaseNoPadding(bytes);
};

export const hashToken = (token: string) => {
  return createHash("sha256").update(token).digest("hex");
};
