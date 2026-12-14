import {
  apiFetch,
  isBackendConfigured,
  parseApiError,
} from "@/lib/api/client";

export { isBackendConfigured };

export type ServiceStatus = "active" | "inactive";
export type ServiceSortOption = "newest" | "price_asc" | "price_desc";

export const SERVICE_CATEGORIES = [
  "Haircut & Styling",
  "Hair Coloring",
  "Hair Treatment",
  "Facial & Skincare",
  "Makeup",
  "Manicure & Pedicure",
  "Spa & Massage",
] as const;

export interface SalonService {
  id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  image: string;
  status: ServiceStatus;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface ServicePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ServicesSummary {
  total: number;
  active: number;
  inactive: number;
}

export interface PublicServicesQuery {
  search?: string;
  category?: string;
  sort?: ServiceSortOption;
  page?: number;
  limit?: number;
}

export interface AdminServicesQuery extends PublicServicesQuery {
  status?: "all" | ServiceStatus;
}

export interface ServiceInput {
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  image: string;
  status?: ServiceStatus;
}

function buildQueryString(params: AdminServicesQuery): string {
  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.category && params.category !== "all") {
    query.set("category", params.category);
  }
  if (params.status && params.status !== "all") {
    query.set("status", params.status);
  }
  if (params.sort) query.set("sort", params.sort);
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export async function fetchActiveServices(
  params: PublicServicesQuery = {},
  signal?: AbortSignal
): Promise<{ services: SalonService[]; pagination: ServicePagination }> {
  if (!isBackendConfigured) {
    return {
      services: [],
      pagination: { page: 1, limit: params.limit ?? 12, total: 0, totalPages: 1 },
    };
  }

  const response = await apiFetch(`/services${buildQueryString(params)}`, {
    method: "GET",
    auth: false,
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, "Failed to load services."));
  }

  const payload = (await response.json()) as {
    data?: SalonService[];
    pagination?: ServicePagination;
  };

  return {
    services: payload.data ?? [],
    pagination: payload.pagination ?? {
      page: 1,
      limit: params.limit ?? 12,
      total: 0,
      totalPages: 1,
    },
  };
}

export async function fetchActiveServiceById(
  id: string,
  signal?: AbortSignal
): Promise<SalonService> {
  const response = await apiFetch(`/services/${encodeURIComponent(id)}`, {
    method: "GET",
    auth: false,
    signal,
  });

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to load service details.")
    );
  }

  const payload = (await response.json()) as { data: SalonService };
  return payload.data;
}

export async function fetchAdminServices(
  params: AdminServicesQuery = {},
  signal?: AbortSignal
): Promise<{
  services: SalonService[];
  pagination: ServicePagination;
  summary: ServicesSummary;
}> {
  if (!isBackendConfigured) {
    return {
      services: [],
      pagination: { page: 1, limit: params.limit ?? 12, total: 0, totalPages: 1 },
      summary: { total: 0, active: 0, inactive: 0 },
    };
  }

  const response = await apiFetch(
    `/services/admin${buildQueryString(params)}`,
    {
      method: "GET",
      auth: true,
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to load services for management.")
    );
  }

  const payload = (await response.json()) as {
    data?: SalonService[];
    pagination?: ServicePagination;
    summary?: ServicesSummary;
  };

  return {
    services: payload.data ?? [],
    pagination: payload.pagination ?? {
      page: 1,
      limit: params.limit ?? 12,
      total: 0,
      totalPages: 1,
    },
    summary: payload.summary ?? { total: 0, active: 0, inactive: 0 },
  };
}

export async function createService(
  input: ServiceInput
): Promise<SalonService> {
  const response = await apiFetch("/services", {
    method: "POST",
    auth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, "Failed to create service."));
  }

  const payload = (await response.json()) as { data: SalonService };
  return payload.data;
}

export async function updateService(
  id: string,
  input: Partial<ServiceInput>
): Promise<SalonService> {
  const response = await apiFetch(`/services/${encodeURIComponent(id)}`, {
    method: "PATCH",
    auth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, "Failed to update service."));
  }

  const payload = (await response.json()) as { data: SalonService };
  return payload.data;
}

export async function setServiceStatus(
  id: string,
  status: ServiceStatus
): Promise<SalonService> {
  const response = await apiFetch(
    `/services/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      auth: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to update service status.")
    );
  }

  const payload = (await response.json()) as { data: SalonService };
  return payload.data;
}

export async function deleteService(id: string): Promise<{ id: string }> {
  const response = await apiFetch(`/services/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, "Failed to delete service."));
  }

  const payload = (await response.json()) as { data: { id: string } };
  return payload.data;
}
