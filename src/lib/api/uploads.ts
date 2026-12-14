import { apiFetch, parseApiError } from "@/lib/api/client";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

function validateImageFile(file: File) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Only JPEG, PNG, WebP, and GIF images are allowed.");
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("Image file is too large. Maximum size is 5 MB.");
  }
}

/**
 * Admin: Uploads a service image file via FormData to POST /api/uploads/service-image.
 * Returns the ImgBB HTTPS image URL to submit with POST/PATCH /api/services.
 */
export async function uploadServiceImage(file: File): Promise<{
  url: string;
  displayUrl: string;
}> {
  validateImageFile(file);

  const formData = new FormData();
  formData.append("image", file);

  // Do NOT set Content-Type manually — the browser sets multipart/form-data + boundary.
  const response = await apiFetch("/uploads/service-image", {
    method: "POST",
    auth: true,
    body: formData,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to upload service image.")
    );
  }

  const payload = (await response.json()) as {
    data: { url: string; displayUrl?: string };
  };

  return {
    url: payload.data.url,
    displayUrl: payload.data.displayUrl || payload.data.url,
  };
}

/**
 * Authenticated user: Uploads a profile photo via FormData to POST /api/uploads/profile-image.
 * Automatically saves the ImgBB HTTPS URL to MongoDB and returns `{ url }`.
 */
export async function uploadProfileImage(
  file: File
): Promise<{ url: string }> {
  validateImageFile(file);

  const formData = new FormData();
  formData.append("image", file);

  const response = await apiFetch("/uploads/profile-image", {
    method: "POST",
    auth: true,
    body: formData,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to upload profile image.")
    );
  }

  const payload = (await response.json()) as { data: { url: string } };
  return { url: payload.data.url };
}
