"use server";

import { redirect } from "next/navigation";
import {
  fromErrorToActionState,
  toActionState,
} from "@/components/form/utils/to-action-state";
import { inngest } from "@/lib/inngest";
import { ticketsPath } from "@/paths";
import { emailVerificationRequested } from "../events/event-email-verification";
import { getAuthOrRedirect } from "../queries/get-auth-or-redirect";
import { canResendVerificationEmail } from "../utils/can-resend-verification-email";

export const emailVerificationResend = async () => {
  const { user } = await getAuthOrRedirect({
    checkEmailVerified: false,
  });

  if (user.emailVerified) {
    redirect(ticketsPath());
  }

  try {
    const canResend = await canResendVerificationEmail(user.id);

    if (!canResend) {
      return toActionState(
        "ERROR",
        "You can only resend the verification email once every minute."
      );
    }

    await inngest.send(emailVerificationRequested.create({ userId: user.id }));
  } catch (error) {
    return fromErrorToActionState(error);
  }

  return toActionState("SUCCESS", "A new code is on its way");
};
