"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  Upload,
  User,
  X,
} from "lucide-react";

import {
  isDisposableEmail,
  isSafeImageUrl,
  validateEmail,
} from "@/lib/email-validation";
import { GoogleIcon } from "@/components/shared/GoogleIcon";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { signIn, signUp } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

const SignUpPage = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const [imageTab, setImageTab] = useState<"upload" | "url">("upload");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [urlPreviewError, setUrlPreviewError] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const passwordRules = [
    { label: "8+ characters", met: password.length >= 8 },
    { label: "One uppercase", met: /[A-Z]/.test(password) },
    { label: "One lowercase", met: /[a-z]/.test(password) },
  ];

  const metCount = passwordRules.filter((rule) => rule.met).length;

  const processSelectedFile = (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid PNG, JPG, or WEBP image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Profile image must be 2 MB or smaller.");
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setError(null);
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    processSelectedFile(e.target.files?.[0]);
  };

  const handleDrop = (e: React.DragEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsDragging(false);
    processSelectedFile(e.dataTransfer.files?.[0]);
  };

  const clearSelectedFile = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isTempEmail = isDisposableEmail(email);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    if (!passwordRules.every((rule) => rule.met)) {
      setError("Please meet all password requirements.");
      return;
    }

    const trimmedUrl = imageUrl.trim();
    if (imageTab === "url" && trimmedUrl && !isSafeImageUrl(trimmedUrl)) {
      setError("Profile image URL must be a valid HTTPS link.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signUp.email({
        name: fullName.trim(),
        email: email.trim(),
        password,
        image: imageTab === "url" && trimmedUrl ? trimmedUrl : undefined,
      });
      if (error) {
        setError(
          error.message || "Unable to create account. Please try again.",
        );
        return;
      }
      toast.add({
        title: "Account created successfully!",
        description: "Welcome to SalonBook — you are now signed in.",
      });
      router.push("/dashboard/user");
      router.refresh();
    } catch {
      setError("Unable to create account. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignUp = async () => {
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

  const isPreviewableUrl = isSafeImageUrl(imageUrl) && !urlPreviewError;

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
          Free Account
        </Badge>
      </div>

      {/* Elevated card */}
      <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white/90 p-6 shadow-xl shadow-[#2B2420]/5 ring-0 backdrop-blur-md sm:p-8">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-[2.1rem]">
            Create your <em className="font-normal text-[#B85C38]">account</em>
          </h1>
          <p className={cn("mt-1.5 text-sm text-[#8A7E75]", sansFont)}>
            Join SalonBook to book and track appointments.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className={cn("mt-6 space-y-4", sansFont)}
        >
          {/* Full Name */}
          <div className="space-y-1.5">
            <Label
              htmlFor="signup-name"
              className="text-xs font-semibold text-[#2B2420]"
            >
              Full Name
            </Label>
            <div className="group relative">
              <User
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85] transition-colors group-focus-within:text-[#B85C38]"
              />
              <Input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] transition-all hover:border-[#D4C6B8] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <Label
              htmlFor="signup-email"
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
                id="signup-email"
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
            <Label
              htmlFor="signup-password"
              className="text-xs font-semibold text-[#2B2420]"
            >
              Password
            </Label>
            <div className="group relative">
              <Lock
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85] transition-colors group-focus-within:text-[#B85C38]"
              />
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Create a password"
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

            {/* Strength meter bar */}
            <div className="grid grid-cols-3 gap-1.5 pt-0.5" aria-hidden>
              {[1, 2, 3].map((step) => {
                const active = metCount >= step;
                const barColor =
                  metCount === 3
                    ? "bg-[#2E7D4F]"
                    : metCount === 2
                      ? "bg-[#D99B38]"
                      : "bg-[#B85C38]";
                return (
                  <span
                    key={step}
                    className={cn(
                      "h-1 rounded-full transition-colors duration-300",
                      active ? barColor : "bg-[#EDE4DC]",
                    )}
                  />
                );
              })}
            </div>

            {/* Password checklist pills */}
            <ul className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {passwordRules.map((rule) => (
                <li
                  key={rule.label}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors",
                    rule.met
                      ? "border-[#CBE5D5] bg-[#EEF8F2] text-[#2E7D4F]"
                      : "border-[#EDE4DC] bg-[#FAF6F1] text-[#8A7E75]",
                  )}
                >
                  {rule.met ? (
                    <CheckCircle2 className="size-3 text-[#2E7D4F]" />
                  ) : (
                    <Circle className="size-3 text-[#C5B8AE]" />
                  )}
                  {rule.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Profile Image */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-[#2B2420]">
                Profile Image
              </Label>
              <span className="text-[11px] text-[#9A8E85]">Optional</span>
            </div>

            <Tabs
              value={imageTab}
              onValueChange={(value) => setImageTab(value as "upload" | "url")}
              className="gap-2.5"
            >
              <TabsList className="grid h-10 w-full grid-cols-2 rounded-xl bg-[#F2EAE2] p-1">
                <TabsTrigger
                  value="upload"
                  className="rounded-lg text-xs font-medium text-[#6F635B] data-active:bg-white data-active:text-[#2B2420] data-active:shadow-sm"
                >
                  Upload image
                </TabsTrigger>
                <TabsTrigger
                  value="url"
                  className="rounded-lg text-xs font-medium text-[#6F635B] data-active:bg-white data-active:text-[#2B2420] data-active:shadow-sm"
                >
                  Image URL
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label="Upload profile photo"
                />

                {imagePreview ? (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E3DAD0] bg-[#FDFBF9] p-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imagePreview}
                        alt="Selected profile preview"
                        className="size-10 shrink-0 rounded-full object-cover ring-2 ring-[#F3E6DD]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#2B2420]">
                          {imageFile?.name}
                        </p>
                        <p className="text-[11px] text-[#8A7E75]">
                          {imageFile
                            ? `${(imageFile.size / 1024).toFixed(0)} KB · Preview only (upload storage planned in backend phase)`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={clearSelectedFile}
                      aria-label="Remove selected photo"
                      className="rounded-full p-1.5 text-[#8A7E75] transition-colors hover:bg-[#F3E6DD] hover:text-[#2B2420]"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={cn(
                      "group flex w-full items-center gap-3.5 rounded-xl border border-dashed px-4 py-3.5 text-left transition-all",
                      isDragging
                        ? "border-[#B85C38] bg-[#FAF0E8]"
                        : "border-[#D8CBBF] bg-[#FDFBF9] hover:border-[#B85C38] hover:bg-white",
                    )}
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F3E6DD] text-[#B85C38] transition-colors group-hover:bg-[#B85C38] group-hover:text-white">
                      <Upload className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[#2B2420]">
                        Click or drag to upload a photo
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#8A7E75]">
                        PNG or JPG, up to 2 MB
                      </p>
                    </div>
                  </button>
                )}
              </TabsContent>

              <TabsContent value="url">
                <div className="flex items-center gap-2.5">
                  <div className="group relative flex-1">
                    <Link2
                      aria-hidden
                      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85] transition-colors group-focus-within:text-[#B85C38]"
                    />
                    <Input
                      type="url"
                      placeholder="https://example.com/photo.jpg"
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setUrlPreviewError(false);
                      }}
                      className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] transition-all hover:border-[#D4C6B8] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
                    />
                  </div>
                  {isPreviewableUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl.trim()}
                      alt="Profile URL preview"
                      onError={() => setUrlPreviewError(true)}
                      className="size-10 shrink-0 rounded-full border border-[#E3DAD0] object-cover"
                    />
                  )}
                </div>
              </TabsContent>
            </Tabs>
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
                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </Button>

          {/* Divider */}
          <div className="flex items-center gap-3 py-0.5">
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
            onClick={handleGoogleSignUp}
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

          <p className="text-center text-[11px] leading-relaxed text-[#9A8E85]">
            By creating an account, you agree to SalonBook&rsquo;s Terms of
            Service and Privacy Policy.
          </p>
        </form>
      </Card>

      <p className={cn("mt-6 text-center text-xs text-[#8A7E75]", sansFont)}>
        Already have an account?{" "}
        <Link
          href="/signin"
          className="font-semibold text-[#B85C38] transition-colors hover:text-[#A04E2E] hover:underline"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
};

export default SignUpPage;
