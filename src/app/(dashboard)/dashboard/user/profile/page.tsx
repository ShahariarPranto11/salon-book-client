"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Link2,
  Loader2,
  Mail,
  Save,
  ShieldCheck,
  Upload,
  User,
} from "lucide-react";

import { authClient, useSession } from "@/lib/auth-client";
import { uploadProfileImage } from "@/lib/api/uploads";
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
  if (!name?.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function MyProfilePage() {
  const router = useRouter();
  const { data: session } = useSession();

  const user = session?.user;

  const [name, setName] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setIsUploadingPhoto(true);
    try {
      const { url } = await uploadProfileImage(file);
      setImageUrl(url);
      setPreviewError(false);
      await authClient.updateUser({ image: url });
      toast.add({
        title: "Profile photo updated",
        description: "Your new photo was uploaded via ImgBB and saved.",
      });
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload profile photo."
      );
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const currentName = name ?? user?.name ?? "";
  const currentImage = imageUrl ?? user?.image ?? "";
  const roleLabel =
    !user?.role || user.role === "user"
      ? "Customer"
      : user.role.charAt(0).toUpperCase() + user.role.slice(1);

  const initials = getInitials(currentName || user?.name);
  const showImagePreview = isSafeImageUrl(currentImage) && !previewError;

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
          updateError.message || "Unable to update profile. Please try again."
        );
        return;
      }

      toast.add({
        title: "Profile updated",
        description: "Your account details have been saved.",
      });
      router.refresh();
    } catch {
      setError("Unable to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
          My Profile
        </h1>
        <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
          Manage your personal details and profile photo.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.4fr]">
        {/* Summary Card */}
        <Card
          className={cn(
            "h-fit items-center gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-6 text-center ring-0",
            sansFont
          )}
        >
          <Avatar className="size-20 after:border-[#E7D8CC]">
            {showImagePreview && (
              <AvatarImage
                src={currentImage.trim()}
                alt={currentName || "Profile photo"}
                onError={() => setPreviewError(true)}
              />
            )}
            <AvatarFallback className="bg-[#F3E6DD] text-xl font-semibold text-[#B85C38]">
              {initials}
            </AvatarFallback>
          </Avatar>

          <h2 className="mt-4 font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
            {currentName || "SalonBook Member"}
          </h2>
          <p className="mt-1 text-xs text-[#8A7E75]">{user?.email}</p>

          <Badge
            variant="outline"
            className="mt-3 h-6 gap-1 border-[#E6DCD2] bg-[#FAF6F1] px-3 text-[11px] font-medium text-[#B85C38]"
          >
            <ShieldCheck className="size-3" />
            {roleLabel}
          </Badge>

          <Separator className="my-5 bg-[#EFE6DE]" />

          <div className="w-full space-y-2.5 text-left text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#8A7E75]">Account Status</span>
              <span className="inline-flex items-center gap-1 font-medium text-[#227A4B]">
                <CheckCircle2 className="size-3.5" />
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#8A7E75]">Role</span>
              <span className="font-medium text-[#2B2420]">{roleLabel}</span>
            </div>
          </div>
        </Card>

        {/* Edit Form Card */}
        <Card
          className={cn(
            "gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-6 ring-0 sm:p-8",
            sansFont
          )}
        >
          <h2 className="text-base font-semibold text-[#2B2420]">
            Profile Information
          </h2>
          <p className="mt-1 text-xs text-[#8A7E75]">
            Changes update your SalonBook account immediately.
          </p>

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            {/* Full Name */}
            <div className="space-y-1.5">
              <Label
                htmlFor="profile-name"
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
                  id="profile-name"
                  type="text"
                  value={currentName}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
                />
              </div>
            </div>

            {/* Email (read-only) */}
            <div className="space-y-1.5">
              <Label
                htmlFor="profile-email"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Email Address
              </Label>
              <div className="relative">
                <Mail
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85]"
                />
                <Input
                  id="profile-email"
                  type="email"
                  value={user?.email ?? ""}
                  disabled
                  className="h-11 rounded-xl border-[#E3DAD0] bg-[#F5EFEA] pl-10 text-sm text-[#6F635B]"
                />
              </div>
              <p className="text-[11px] text-[#8A7E75]">
                Email address is tied to your login credentials and cannot be
                edited here.
              </p>
            </div>

            {/* Profile Image URL */}
            <div className="space-y-1.5">
              <Label
                htmlFor="profile-image"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Profile Image URL
              </Label>
              <div className="group relative">
                <Link2
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85] transition-colors group-focus-within:text-[#B85C38]"
                />
                <Input
                  id="profile-image"
                  type="url"
                  value={currentImage}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setPreviewError(false);
                  }}
                  placeholder="https://example.com/avatar.jpg"
                  className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420] placeholder:text-[#A89C93] focus-visible:border-[#B85C38] focus-visible:bg-white focus-visible:ring-[#B85C38]/20"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E3DAD0] bg-[#FAF6F1] px-3.5 py-1.5 text-xs font-medium text-[#2B2420] transition-colors hover:border-[#B85C38] hover:text-[#B85C38]">
                  {isUploadingPhoto ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin text-[#B85C38]" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="size-3.5 text-[#B85C38]" />
                      Upload Photo (ImgBB)
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handlePhotoUpload}
                    disabled={isUploadingPhoto}
                    className="hidden"
                  />
                </label>
                <span className="text-[11px] text-[#8A7E75]">
                  JPEG, PNG, WebP, or GIF up to 5 MB.
                </span>
              </div>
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

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={isSaving}
                className="h-11 rounded-full bg-[#B85C38] px-7 text-sm font-medium text-white shadow-md shadow-[#B85C38]/20 hover:bg-[#A04E2E]"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="size-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
