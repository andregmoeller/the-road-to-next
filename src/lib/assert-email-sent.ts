import { NonRetriableError } from "inngest";

type EmailResult = {
  error: { name: string; message: string; statusCode: number | null } | null;
};

export const assertEmailSent = ({ error }: EmailResult) => {
  if (!error) {
    return;
  }

  const { name, message, statusCode } = error;
  const text = `${name}: ${message}`;
  const isPermanent =
    statusCode !== null &&
    statusCode >= 400 &&
    statusCode < 500 &&
    statusCode !== 429;

  throw isPermanent ? new NonRetriableError(text) : new Error(text);
};
