"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Save,
} from "lucide-react";

import {
  createService,
  SERVICE_CATEGORIES,
  type ServiceStatus,
} from "@/lib/api/services";
import { uploadServiceImage } from "@/lib/api/uploads";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

export default function AdminAddServicePage() {
  const router = useRouter();

  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState<string>(SERVICE_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("45");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<ServiceStatus>("active");

  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const uploaded = await uploadServiceImage(file);
      setImageUrl(uploaded.url);
      toast.add({
        title: "Image uploaded",
        description: "Service image uploaded via ImgBB.",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload image to ImgBB."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!serviceName.trim()) {
      setError("Service name is required.");
      return;
    }
    if (!imageUrl) {
      setError("Please upload a service image first.");
      return;
    }
    const numericPrice = Number(price);
    const numericDuration = Number(duration);
    if (Number.isNaN(numericPrice) || numericPrice <= 0) {
      setError("Price must be greater than 0.");
      return;
    }
    if (Number.isNaN(numericDuration) || numericDuration <= 0) {
      setError("Duration must be greater than 0 minutes.");
      return;
    }

    setIsSubmitting(true);
    try {
      await createService({
        serviceName: serviceName.trim(),
        category,
        description: description.trim(),
        price: numericPrice,
        duration: numericDuration,
        image: imageUrl,
        status,
      });

      toast.add({
        title: "Service created",
        description: `${serviceName.trim()} has been added to your salon menu.`,
      });
      router.push("/dashboard/admin/services");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create service."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href="/dashboard/admin/services"
          className={cn(
            "inline-flex items-center gap-1.5 text-xs font-medium text-[#6F635B] hover:text-[#B85C38]",
            sansFont
          )}
        >
          <ArrowLeft className="size-3.5" />
          Back to Manage Services
        </Link>
        <h1 className="mt-3 text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
          Add New Service
        </h1>
        <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
          Create a new salon treatment with pricing, duration, and an ImgBB
          image upload.
        </p>
      </div>

      <Card
        className={cn(
          "gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-6 ring-0 sm:p-8",
          sansFont
        )}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Image Upload */}
          <div className="space-y-2">
            <Label
              htmlFor="service-image-file"
              className="text-xs font-semibold text-[#2B2420]"
            >
              Service Image (ImgBB Upload)
            </Label>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="relative flex h-28 w-40 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#D7C8BA] bg-[#FAF6F1]">
                {imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageUrl}
                    alt="Uploaded service preview"
                    className="size-full object-cover"
                  />
                ) : (
                  <ImagePlus className="size-7 text-[#B85C38]/60" />
                )}
              </div>

              <div className="flex-1 space-y-2">
                <Input
                  id="service-image-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="h-11 cursor-pointer rounded-xl border-[#E3DAD0] bg-[#FDFBF9] pt-2 text-xs text-[#2B2420]"
                />
                {isUploading ? (
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#B85C38]">
                    <Loader2 className="size-3.5 animate-spin" />
                    Uploading image to ImgBB...
                  </p>
                ) : imageUrl ? (
                  <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#227A4B]">
                    <CheckCircle2 className="size-3.5" />
                    Image uploaded and ready.
                  </p>
                ) : (
                  <p className="text-[11px] text-[#8A7E75]">
                    JPEG, PNG, WebP, or GIF up to 5 MB.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label
                htmlFor="service-name"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Service Name
              </Label>
              <Input
                id="service-name"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                placeholder="e.g., Signature Haircut & Blowout"
                required
                className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] text-sm text-[#2B2420]"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="service-category"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Category
              </Label>
              <select
                id="service-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#E3DAD0] bg-[#FDFBF9] px-3 text-sm text-[#2B2420] outline-none focus:border-[#B85C38]"
              >
                {SERVICE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label
                htmlFor="service-price"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Price (USD)
              </Label>
              <Input
                id="service-price"
                type="number"
                step="0.01"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="65"
                required
                className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] text-sm text-[#2B2420]"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="service-duration"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Duration (Minutes)
              </Label>
              <Input
                id="service-duration"
                type="number"
                min="5"
                max="600"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="45"
                required
                className="h-11 rounded-xl border-[#E3DAD0] bg-[#FDFBF9] text-sm text-[#2B2420]"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="service-status"
                className="text-xs font-semibold text-[#2B2420]"
              >
                Status
              </Label>
              <select
                id="service-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ServiceStatus)}
                className="h-11 w-full rounded-xl border border-[#E3DAD0] bg-[#FDFBF9] px-3 text-sm text-[#2B2420] outline-none focus:border-[#B85C38]"
              >
                <option value="active">Active (Visible)</option>
                <option value="inactive">Inactive (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="service-description"
              className="text-xs font-semibold text-[#2B2420]"
            >
              Description
            </Label>
            <Textarea
              id="service-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what is included in this salon service..."
              required
              className="rounded-xl border-[#E3DAD0] bg-[#FDFBF9] text-sm text-[#2B2420]"
            />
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

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/admin/services" />}
              className="h-11 rounded-full border-[#E3DAD0] bg-white px-6 text-sm text-[#2B2420]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="h-11 rounded-full bg-[#B85C38] px-7 text-sm font-medium text-white shadow-md shadow-[#B85C38]/20 hover:bg-[#A04E2E]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Create Service
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
