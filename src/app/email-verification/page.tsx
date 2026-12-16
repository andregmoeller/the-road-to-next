import { redirect } from "next/navigation";
import { CardCompact } from "@/components/card-compact";
import { getAuth } from "@/features/auth/actions/get-auth";
import { EmailVerificationForm } from "@/features/auth/components/email-verification-form";
import { signInPath, ticketsPath } from "@/paths";

const EmailVerificationPage = async () => {
  const { user } = await getAuth();

  if (!user) {
    redirect(signInPath());
  }

  if (user.emailVerified) {
    redirect(ticketsPath());
  }

  return (
    <div className="flex-1 flex flex-col justify-center items-center">
      <CardCompact
        title="Verify Email"
        description="Please verify your email to continue"
        className="w-full max-w-105 animate-fade-from-top"
        content={<EmailVerificationForm />}
      />
    </div>
  );
};

export default EmailVerificationPage;
