import { NonRetriableError } from "inngest";
import { describe, expect, it } from "vitest";
import { assertEmailSent } from "./assert-email-sent";

const failure = (statusCode: number | null) => ({
  error: { name: "some_error", message: "Something failed", statusCode },
});

const catchError = (statusCode: number | null) => {
  try {
    assertEmailSent(failure(statusCode));
  } catch (error) {
    return error;
  }
};

describe("assertEmailSent", () => {
  it("does nothing when the email was sent", () => {
    expect(() => assertEmailSent({ error: null })).not.toThrow();
  });

  it.each([400, 403, 422])("does not retry status %i", (statusCode) => {
    expect(catchError(statusCode)).toBeInstanceOf(NonRetriableError);
  });

  it.each([429, 500, 503, null])("retries status %s", (statusCode) => {
    const error = catchError(statusCode);

    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(NonRetriableError);
  });

  it("puts the name and message of the Resend error into the message", () => {
    expect(catchError(500)).toHaveProperty(
      "message",
      "some_error: Something failed"
    );
  });
});
