"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";

import { isDisposableEmail, validateEmail } from "@/lib/email-validation";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { GoogleIcon } from "@/components/shared/GoogleIcon";
import { authClient, signIn } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const SignInPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const router = useRouter();

  const isTempEmail = isDisposableEmail(email);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    if (!password) {
      setError("Invalid email or password. Please try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signIn.email({
        email: email.trim(),
        password,
        rememberMe,
      });
      if (error) {
        setError(
          error.message || "Invalid email or password. Please try again.",
        );
        return;
      }
      const sessionRes = await authClient.getSession();
      const targetPath =
        sessionRes.data?.user?.role === "admin"
          ? "/dashboard/admin"
          : "/dashboard/user";

      toast.add({
        title: "Signed in successfully!",
        description: "Welcome back to SalonBook.",
      });
      router.push(targetPath);
      router.refresh();
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsGoogleLoading(true);
    try {
      const { error } = await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
      if (error) {
        setError(
          error.message || "Unable to continue with Google. Please try again.",
        );
        setIsGoogleLoading(false);
      }
    } catch {
      setError("Unable to continue with Google. Please try again.");
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="w-full motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:duration-500">
      {/* Top row */}
      <div className="mb-5 flex items-center justify-between">
        <Link
          href="/"
          className={cn(
            "group inline-flex items-center gap-1.5 text-xs font-medium text-[#B85C38] transition-colors hover:text-[#A04E2E]",
            sansFont,
          )}
        >
          <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
          Back to home
        </Link>

        <Badge
          variant="outline"
          className={cn(
            "h-6 gap-1 border-[#E6DCD2] bg-white/80 px-2.5 text-[11px] font-medium text-[#6F635B]",
            sansFont,
          )}
        >
          <Sparkles className="size-3 text-[#B85C38]" />
          Member Access
        </Badge>
      </div>

      {/* Elevated card */}
      <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white/90 p-6 shadow-xl shadow-[#2B2420]/5 ring-0 backdrop-blur-md sm:p-8">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-[2.1rem]">
            Welcome <em className="font-normal text-[#B85C38]">back</em>
          </h1>
          <p className={cn("mt-1.5 text-sm text-[#8A7E75]", sansFont)}>
            Sign in to manage your appointments.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className={cn("mt-7 space-y-5", sansFont)}
        >
          {/* Email */}
          <div className="space-y-2">
            <Label
              htmlFor="signin-email"
              className="text-xs font-semibold text-[#2B2420]"
            >
              Email
            </Label>
            <div className="group relative">
              <Mail
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85] transition-colors group-focus-within:text-[#B85C38]"
              />
              <Input
                id="signin-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                suppressHydrationWarning
                aria-invalid={isTempEmail}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn(
                  "h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] transition-all hover:border-[#D4C6B8] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20",
                  isTempEmail &&
                    "border-[#E08A8A] focus-visible:border-[#B43C3C] focus-visible:ring-[#B43C3C]/20",
                )}
              />
            </div>
            {isTempEmail && (
              <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#B43C3C]">
                <AlertCircle className="size-3.5 shrink-0" />
                Temporary or disposable email addresses are not allowed.
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="signin-password"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Password
              </Label>
              <button
                type="button"
                onClick={() =>
                  toast.add({
                    title: "Password reset coming soon",
                    description:
                      "Please contact hello@salonbook.com if you need account recovery.",
                  })
                }
                className="text-xs font-medium text-[#B85C38] transition-colors hover:text-[#A04E2E] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="group relative">
              <Lock
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85] transition-colors group-focus-within:text-[#B85C38]"
              />
              <Input
                id="signin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                suppressHydrationWarning
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pr-10 pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] transition-all hover:border-[#D4C6B8] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-[#8A7E75] transition-colors hover:bg-[#F3E6DD]/60 hover:text-[#2B2420]"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div className="flex items-center gap-2">
            <Checkbox
              id="signin-remember"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(Boolean(checked))}
              className="border-[#D8CBBF] data-checked:border-[#B85C38] data-checked:bg-[#B85C38] data-checked:text-white"
            />
            <Label
              htmlFor="signin-remember"
              className="cursor-pointer text-xs font-normal text-[#6F635B]"
            >
              Keep me signed in
            </Label>
          </div>

          {/* Error banner */}
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-[#F2C9C9] bg-[#FCECEC] px-3.5 py-2.5 text-xs font-medium text-[#B43C3C]"
            >
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            disabled={isSubmitting}
            className="group h-11 w-full rounded-full bg-[#B85C38] text-sm font-medium text-white shadow-lg shadow-[#B85C38]/20 transition-all hover:-translate-y-0.5 hover:bg-[#A04E2E] hover:shadow-xl hover:shadow-[#B85C38]/25"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Signing In...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </Button>

          {/* Divider */}
          <div className="flex items-center gap-3 py-1">
            <Separator className="flex-1 bg-[#EDE4DC]" />
            <span className="text-[11px] font-medium tracking-wide text-[#9A8E85] uppercase">
              or continue with
            </span>
            <Separator className="flex-1 bg-[#EDE4DC]" />
          </div>

          {/* Google auth */}
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting || isGoogleLoading}
            onClick={handleGoogleSignIn}
            className="h-11 w-full rounded-full border-[#E3DAD0] bg-white text-sm font-medium text-[#2B2420] transition-all hover:-translate-y-0.5 hover:border-[#B85C38]/50 hover:bg-[#FAF6F1]"
          >
            {isGoogleLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Redirecting to Google...
              </>
            ) : (
              <>
                <GoogleIcon />
                Continue with Google
              </>
            )}
          </Button>
        </form>
      </Card>

      <p className={cn("mt-6 text-center text-xs text-[#8A7E75]", sansFont)}>
        New to SalonBook?{" "}
        <Link
          href="/signup"
          className="font-semibold text-[#B85C38] transition-colors hover:text-[#A04E2E] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
};

export default SignInPage;
