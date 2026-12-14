import {
  apiFetch,
  isBackendConfigured,
  parseApiError,
} from "@/lib/api/client";

export { isBackendConfigured };

export type UserRole = "admin" | "user";

export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  isBlocked: boolean;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface UsersSummary {
  total: number;
  customers: number;
  admins: number;
  active: number;
  blocked: number;
}

export interface FetchUsersParams {
  search?: string;
  role?: "all" | "user" | "admin";
  status?: "all" | "active" | "blocked";
}

export async function fetchMyProfile(
  signal?: AbortSignal
): Promise<ManagedUser> {
  const response = await apiFetch("/users/me", {
    method: "GET",
    auth: true,
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, "Failed to load profile."));
  }

  const payload = (await response.json()) as { data: ManagedUser };
  return payload.data;
}

export async function updateMyProfile(input: {
  name?: string;
  image?: string | null;
}): Promise<ManagedUser> {
  const response = await apiFetch("/users/me", {
    method: "PATCH",
    auth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, "Failed to update profile."));
  }

  const payload = (await response.json()) as { data: ManagedUser };
  return payload.data;
}

export async function fetchAdminUsers(
  params: FetchUsersParams = {},
  signal?: AbortSignal
): Promise<{ users: ManagedUser[]; summary: UsersSummary }> {
  if (!isBackendConfigured) {
    return {
      users: [],
      summary: { total: 0, customers: 0, admins: 0, active: 0, blocked: 0 },
    };
  }

  const query = new URLSearchParams();
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.role && params.role !== "all") query.set("role", params.role);
  if (params.status && params.status !== "all") query.set("status", params.status);

  const qs = query.toString();
  const response = await apiFetch(`/users${qs ? `?${qs}` : ""}`, {
    method: "GET",
    auth: true,
    signal,
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response, "Failed to load users."));
  }

  const payload = (await response.json()) as {
    data?: ManagedUser[];
    summary?: UsersSummary;
  };

  return {
    users: payload.data ?? [],
    summary: payload.summary ?? {
      total: 0,
      customers: 0,
      admins: 0,
      active: 0,
      blocked: 0,
    },
  };
}

export async function blockCustomer(userId: string): Promise<ManagedUser> {
  const response = await apiFetch(
    `/users/${encodeURIComponent(userId)}/block`,
    {
      method: "PATCH",
      auth: true,
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to block customer.")
    );
  }

  const payload = (await response.json()) as { data: ManagedUser };
  return payload.data;
}

export async function unblockCustomer(userId: string): Promise<ManagedUser> {
  const response = await apiFetch(
    `/users/${encodeURIComponent(userId)}/unblock`,
    {
      method: "PATCH",
      auth: true,
    }
  );

  if (!response.ok) {
    throw new Error(
      await parseApiError(response, "Failed to unblock customer.")
    );
  }

  const payload = (await response.json()) as { data: ManagedUser };
  return payload.data;
}
