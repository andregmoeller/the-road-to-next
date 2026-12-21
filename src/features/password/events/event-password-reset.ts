import { eventType, NonRetriableError, staticSchema } from "inngest";
import { assertEmailSent } from "@/lib/assert-email-sent";
import { inngest } from "@/lib/inngest";
import { prisma } from "@/lib/prisma";
import { sendEmailPasswordReset } from "../emails/send-email-password-reset";
import { generatePasswordResetLink } from "../utils/generate-password-reset-link";

export const passwordResetRequested = eventType("app/password.password-reset", {
  schema: staticSchema<{ userId: string }>(),
});

export const passwordResetEvent = inngest.createFunction(
  {
    id: "password-reset",
    triggers: [passwordResetRequested],
    rateLimit: { key: "event.data.userId", limit: 1, period: "5m" },
  },
  async ({ event }) => {
    const { userId } = event.data;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NonRetriableError(`User ${userId} not found`);
    }

    const passwordResetLink = await generatePasswordResetLink(user.id);

    const result = await sendEmailPasswordReset(
      user.username,
      user.email,
      passwordResetLink
    );

    assertEmailSent(result);

    return { event, body: result };
  }
);
