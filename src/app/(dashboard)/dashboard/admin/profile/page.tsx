"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Lock,
  Mail,
  Shield,
  Upload,
  User,
} from "lucide-react";

import { authClient, useSession } from "@/lib/auth-client";
import { isSafeImageUrl } from "@/lib/email-validation";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "@/components/ui/toast";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

function getInitials(name?: string | null) {
  if (!name?.trim()) return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function AdminProfilePage() {
  const router = useRouter();
  const { data: session } = useSession();

  const user = session?.user;

  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftImage, setDraftImage] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const imageInputRef = useRef<HTMLInputElement>(null);

  const currentName = draftName ?? user?.name ?? "";
  const currentImage = draftImage ?? user?.image ?? "";

  const hasChanges =
    currentName.trim() !== (user?.name ?? "").trim() ||
    currentImage.trim() !== (user?.image ?? "").trim();

  const initials = getInitials(currentName || user?.name);
  const showImagePreview = isSafeImageUrl(currentImage) && !previewError;

  const handleChangePhotoClick = () => {
    const input = imageInputRef.current;
    if (!input) return;
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    input.focus();
  };

  const handleCancel = () => {
    setDraftName(null);
    setDraftImage(null);
    setPreviewError(false);
    setError(null);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const trimmedName = currentName.trim();
    const trimmedImage = currentImage.trim();

    if (!trimmedName) {
      setError("Full name cannot be empty.");
      return;
    }

    if (trimmedImage && !isSafeImageUrl(trimmedImage)) {
      setError("Profile image URL must be a valid HTTPS link.");
      return;
    }

    setIsSaving(true);
    try {
      const { error: updateError } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || undefined,
      });

      if (updateError) {
        setError(
          updateError.message || "Unable to update profile. Please try again.",
        );
        return;
      }

      setDraftName(null);
      setDraftImage(null);
      toast.add({
        title: "Profile updated",
        description: "Your administrator details have been saved.",
      });
      router.refresh();
    } catch {
      setError("Unable to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
          My Profile
        </h1>
        <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
          Update your personal information.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[0.85fr_1.45fr]">
        {/* Left Identity Card */}
        <Card
          className={cn(
            "gap-0 overflow-hidden rounded-3xl border border-[#EAE0D6] bg-white p-0 shadow-xs ring-0",
            sansFont,
          )}
        >
          {/* Decorative warm gradient header */}
          <div
            aria-hidden
            className="h-20 w-full bg-gradient-to-r from-[#F5E6DA] via-[#F2DFCF] to-[#FAF1EA]"
          />

          <div className="flex flex-col items-center px-6 pb-7 text-center">
            <Avatar className="-mt-12 size-24 shadow-sm ring-4 ring-white after:border-[#E7D8CC]">
              {showImagePreview && (
                <AvatarImage
                  src={currentImage.trim()}
                  alt={currentName || "Admin profile photo"}
                  onError={() => setPreviewError(true)}
                />
              )}
              <AvatarFallback className="bg-[#F3E6DD] text-2xl font-semibold text-[#B85C38]">
                {initials}
              </AvatarFallback>
            </Avatar>

            <h2 className="mt-4 font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
              {currentName || "Salon Admin"}
            </h2>

            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#F5E8DE] px-3 py-1 text-xs font-medium text-[#B85C38]">
              <span
                aria-hidden
                className="size-1.5 rounded-full bg-[#B85C38]"
              />
              Admin
            </span>

            <p className="mt-2 text-xs text-[#8A7E75]">{user?.email}</p>

            <div className="mt-4 flex flex-col items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleChangePhotoClick}
                className="h-9 rounded-full border-[#E3DAD0] bg-white px-4 text-xs font-medium text-[#2B2420] hover:border-[#B85C38]/60 hover:bg-[#FAF6F1] hover:text-[#B85C38]"
              >
                <Upload className="size-3.5 text-[#B85C38]" />
                Change photo
              </Button>

              {currentImage.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftImage("");
                    setPreviewError(false);
                  }}
                  className="cursor-pointer text-[11px] font-medium text-[#8A7E75] transition-colors hover:text-[#B43C3C]"
                >
                  Remove photo
                </button>
              )}
            </div>

            <Separator className="my-5 bg-[#EFE6DE]" />

            <div className="w-full space-y-2.5 text-left text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#8A7E75]">Role</span>
                <span className="font-medium text-[#2B2420]">
                  Administrator
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8A7E75]">Access Level</span>
                <span className="font-medium text-[#2B2420]">Full Panel</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Right Form Card */}
        <Card
          className={cn(
            "gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-6 shadow-xs ring-0 sm:p-8",
            sansFont,
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#2B2420]">
              Profile information
            </h2>
            {hasChanges && (
              <Badge
                variant="outline"
                className="h-6 border-[#E8D2C2] bg-[#FAF0E8] px-2.5 text-[11px] font-medium text-[#B85C38]"
              >
                Unsaved changes
              </Badge>
            )}
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            {/* Full Name */}
            <div className="space-y-1.5">
              <Label
                htmlFor="admin-profile-name"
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
                  id="admin-profile-name"
                  type="text"
                  value={currentName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Salon Admin"
                  className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] transition-all hover:border-[#D4C6B8] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
                />
              </div>
            </div>

            {/* Email (cannot be changed) */}
            <div className="space-y-1.5">
              <Label
                htmlFor="admin-profile-email"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Email (cannot be changed)
              </Label>
              <div className="relative">
                <Mail
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85]"
                />
                <Input
                  id="admin-profile-email"
                  type="email"
                  value={user?.email ?? ""}
                  disabled
                  className="h-11 rounded-xl border-[#E5DBD2] bg-[#EFE7E0]/75 pr-10 pl-10 text-sm text-[#6F635B]"
                />
                <Lock
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2 text-[#9A8E85]"
                />
              </div>
            </div>

            {/* Profile Image URL */}
            <div className="space-y-1.5">
              <Label
                htmlFor="admin-profile-image"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Profile Image URL
              </Label>
              <div className="group relative">
                <ImageIcon
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85] transition-colors group-focus-within:text-[#B85C38]"
                />
                <Input
                  ref={imageInputRef}
                  id="admin-profile-image"
                  type="url"
                  value={currentImage}
                  onChange={(e) => {
                    setDraftImage(e.target.value);
                    setPreviewError(false);
                  }}
                  placeholder="https://i.ibb.co/your-image.jpg"
                  className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] transition-all hover:border-[#D4C6B8] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
                />
              </div>
            </div>

            {/* Security notice */}
            <div className="flex items-center gap-2.5 rounded-xl border border-[#D4E3F6] bg-[#EBF2FB] px-4 py-3 text-xs font-medium text-[#2F5B95]">
              <Shield className="size-4 shrink-0" />
              <span>
                Role and blocked status cannot be changed from the profile form.
              </span>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-[#F2C9C9] bg-[#FCECEC] px-3.5 py-2.5 text-xs font-medium text-[#B43C3C]"
              >
                <AlertCircle className="size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="submit"
                disabled={!hasChanges || isSaving}
                className="h-11 rounded-full bg-[#B85C38] px-7 text-sm font-medium text-white shadow-md shadow-[#B85C38]/20 transition-all hover:bg-[#A04E2E] disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!hasChanges || isSaving}
                onClick={handleCancel}
                className="h-11 rounded-full border-[#E3DAD0] bg-white px-7 text-sm font-medium text-[#2B2420] hover:border-[#B85C38]/50 hover:bg-[#FAF6F1] disabled:opacity-50"
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
