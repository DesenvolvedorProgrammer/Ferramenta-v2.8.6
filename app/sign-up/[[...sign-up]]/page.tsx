import { SignUp } from "@clerk/nextjs";
import { dark } from "@clerk/themes";

const clerkAppearance = {
  baseTheme: dark,
  variables: {
    colorBackground: "#181818",
    colorPrimary: "#6366f1",
    colorText: "#f5f5f5",
    colorTextSecondary: "#b8b8b8",
    colorInputBackground: "#242424",
    colorInputText: "#f5f5f5",
    colorDanger: "#ef4444",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "mx-auto w-full max-w-md",
    card: "border border-border bg-card shadow-premium",
    headerTitle: "text-content-primary",
    headerSubtitle: "text-content-muted",
    socialButtonsBlockButton: "border-border bg-surface-medium text-content-primary hover:bg-surface-high",
    formButtonPrimary: "bg-primary text-white hover:brightness-110",
    formFieldInput: "border-border bg-surface-medium text-content-primary",
    footerActionText: "text-content-muted",
    footerActionLink: "text-primary",
  },
};

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background bg-[radial-gradient(#1c1c1c_1px,transparent_1px)] [background-size:20px_20px] px-4">
      <SignUp
        routing="path"
        path="/sign-up"
        signInUrl="/sign-in"
        appearance={clerkAppearance}
      />
    </main>
  );
}
