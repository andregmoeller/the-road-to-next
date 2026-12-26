import { eventType, NonRetriableError, staticSchema } from "inngest";
import { assertEmailSent } from "@/lib/assert-email-sent";
import { inngest } from "@/lib/inngest";
import { prisma } from "@/lib/prisma";
import { sendEmailVerification } from "../emails/send-email-verification";
import { generateEmailVerificationCode } from "../utils/generate-email-verification-code";

export const emailVerificationRequested = eventType(
  "app/auth.email-verification-requested",
  {
    schema: staticSchema<{ userId: string }>(),
  }
);

export const emailVerificationEvent = inngest.createFunction(
  {
    id: "email-verification",
    triggers: [emailVerificationRequested],
    rateLimit: { key: "event.data.userId", limit: 1, period: "1m" },
  },
  async ({ event }) => {
    const { userId } = event.data;

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new NonRetriableError(`User ${userId} not found`);
    }

    if (user.emailVerified) {
      return { event, skipped: "already verified" };
    }

    const verificationCode = await generateEmailVerificationCode(
      user.id,
      user.email
    );

    const result = await sendEmailVerification(
      user.username,
      user.email,
      verificationCode
    );

    assertEmailSent(result);

    return { event, body: result };
  }
);
