"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Pencil,
  Plus,
  Power,
  Scissors,
  Search,
  Trash2,
} from "lucide-react";

import {
  deleteService,
  fetchAdminServices,
  isBackendConfigured,
  SERVICE_CATEGORIES,
  setServiceStatus,
  updateService,
  type SalonService,
  type ServicesSummary,
  type ServiceStatus,
} from "@/lib/api/services";
import { uploadServiceImage } from "@/lib/api/uploads";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

export default function AdminServicesPage() {
  const [services, setServices] = useState<SalonService[]>([]);
  const [summary, setSummary] = useState<ServicesSummary>({
    total: 0,
    active: 0,
    inactive: 0,
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ServiceStatus>(
    "all"
  );
  const [isLoading, setIsLoading] = useState<boolean>(isBackendConfigured);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Edit dialog state
  const [editTarget, setEditTarget] = useState<SalonService | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");
  const [isUploadingEditImg, setIsUploadingEditImg] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<SalonService | null>(null);

  useEffect(() => {
    if (!isBackendConfigured) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      setIsLoading(true);
      fetchAdminServices(
        { search, status: statusFilter, limit: 50 },
        controller.signal
      )
        .then((res) => {
          setServices(res.services);
          setSummary(res.summary);
          setError(null);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setError(
            err instanceof Error ? err.message : "Failed to load services."
          );
        })
        .finally(() => {
          if (!controller.signal.aborted) setIsLoading(false);
        });
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, statusFilter]);

  const openEditDialog = (svc: SalonService) => {
    setEditTarget(svc);
    setEditName(svc.serviceName);
    setEditCategory(svc.category);
    setEditPrice(String(svc.price));
    setEditDuration(String(svc.duration));
    setEditDescription(svc.description);
    setEditImage(svc.image);
  };

  const handleEditImageFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingEditImg(true);
    try {
      const uploaded = await uploadServiceImage(file);
      setEditImage(uploaded.url);
      toast.add({ title: "Image uploaded", description: "New image ready." });
    } catch (err) {
      toast.add({
        title: "Upload failed",
        description: err instanceof Error ? err.message : "Upload error.",
        type: "error",
      });
    } finally {
      setIsUploadingEditImg(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;

    setIsSavingEdit(true);
    try {
      const updated = await updateService(editTarget.id, {
        serviceName: editName.trim(),
        category: editCategory,
        price: Number(editPrice),
        duration: Number(editDuration),
        description: editDescription.trim(),
        image: editImage,
      });

      setServices((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setEditTarget(null);
      toast.add({
        title: "Service updated",
        description: `${updated.serviceName} has been saved.`,
      });
    } catch (err) {
      toast.add({
        title: "Update failed",
        description: err instanceof Error ? err.message : "Could not update.",
        type: "error",
      });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleStatus = async (svc: SalonService) => {
    if (busyId) return;
    const nextStatus: ServiceStatus =
      svc.status === "active" ? "inactive" : "active";
    setBusyId(svc.id);
    try {
      const updated = await setServiceStatus(svc.id, nextStatus);
      setServices((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setSummary((prev) => ({
        ...prev,
        active:
          nextStatus === "active"
            ? prev.active + 1
            : Math.max(0, prev.active - 1),
        inactive:
          nextStatus === "inactive"
            ? prev.inactive + 1
            : Math.max(0, prev.inactive - 1),
      }));
      toast.add({
        title:
          nextStatus === "active" ? "Service activated" : "Service deactivated",
        description: `${updated.serviceName} is now ${nextStatus}.`,
      });
    } catch (err) {
      toast.add({
        title: "Status update failed",
        description: err instanceof Error ? err.message : "Please try again.",
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      await deleteService(deleteTarget.id);
      setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setSummary((prev) => ({
        total: Math.max(0, prev.total - 1),
        active:
          deleteTarget.status === "active"
            ? Math.max(0, prev.active - 1)
            : prev.active,
        inactive:
          deleteTarget.status === "inactive"
            ? Math.max(0, prev.inactive - 1)
            : prev.inactive,
      }));
      toast.add({
        title: "Service deleted",
        description: `${deleteTarget.serviceName} has been removed.`,
      });
      setDeleteTarget(null);
    } catch (err) {
      toast.add({
        title: "Delete failed",
        description: err instanceof Error ? err.message : "Could not delete.",
        type: "error",
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
            Manage Services
          </h1>
          <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
            Add, edit, activate, or remove SalonBook service listings.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/dashboard/admin/services/new" />}
          className={cn(
            "h-10 rounded-full bg-[#B85C38] px-5 text-xs font-medium text-white shadow-sm hover:bg-[#A04E2E]",
            sansFont
          )}
        >
          <Plus className="size-4" />
          Add Service
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Services",
            value: summary.total,
            icon: Scissors,
            bg: "bg-[#F5E8DE] text-[#B85C38]",
          },
          {
            label: "Active Services",
            value: summary.active,
            icon: CheckCircle2,
            bg: "bg-[#E5F4EC] text-[#227A4B]",
          },
          {
            label: "Inactive Services",
            value: summary.inactive,
            icon: Power,
            bg: "bg-[#FBF1D6] text-[#9A6E1B]",
          },
        ].map(({ label, value, icon: Icon, bg }) => (
          <Card
            key={label}
            className="flex-row items-center gap-4 rounded-2xl border border-[#EAE0D6] bg-white px-5 py-5 ring-0"
          >
            <span
              className={cn(
                "flex size-12 shrink-0 items-center justify-center rounded-2xl",
                bg
              )}
            >
              <Icon className="size-5" />
            </span>
            <div>
              <p className="text-2xl leading-none font-semibold text-[#2B2420]">
                {value}
              </p>
              <p className={cn("mt-1.5 text-xs text-[#8A7E75]", sansFont)}>
                {label}
              </p>
            </div>
          </Card>
        ))}
      </div>

      {/* Table Card */}
      <Card className="gap-0 rounded-3xl border border-[#EAE0D6] bg-white p-5 ring-0 sm:p-7">
        <div
          className={cn(
            "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
            sansFont
          )}
        >
          <div className="relative max-w-sm flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#9A8E85]"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="h-10 rounded-full border-[#E3DAD0] bg-[#FDFBF9] pl-10 text-sm text-[#2B2420]"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-[#EAE0D6] bg-[#FAF6F1] p-1">
            {(["all", "active", "inactive"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setStatusFilter(opt)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                  statusFilter === opt
                    ? "bg-[#B85C38] text-white"
                    : "text-[#6F635B] hover:text-[#2B2420]"
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className={cn(
              "mt-5 flex items-center gap-2.5 rounded-2xl border border-[#F2C9C9] bg-[#FCECEC] px-4 py-3 text-xs font-medium text-[#B43C3C]",
              sansFont
            )}
          >
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-5 overflow-hidden rounded-2xl border border-[#EFE6DE]">
          <Table className={sansFont}>
            <TableHeader>
              <TableRow className="border-[#EFE6DE] bg-[#F3E9E0] hover:bg-[#F3E9E0]">
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Service
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Price & Duration
                </TableHead>
                <TableHead className="px-4 py-3 text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Status
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-[11px] font-semibold tracking-wider text-[#6F635B] uppercase">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <TableRow key={idx} className="border-[#EFE6DE]">
                    <TableCell className="px-4 py-3.5">
                      <Skeleton className="h-10 w-48 bg-[#EFE6DE]" />
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <Skeleton className="h-4 w-24 bg-[#EFE6DE]" />
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <Skeleton className="h-5 w-16 rounded-full bg-[#EFE6DE]" />
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-32 rounded-full bg-[#EFE6DE]" />
                    </TableCell>
                  </TableRow>
                ))
              ) : services.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-12 text-center text-sm text-[#8A7E75]"
                  >
                    No services found. Click &ldquo;Add Service&rdquo; to create
                    your first listing.
                  </TableCell>
                </TableRow>
              ) : (
                services.map((svc) => {
                  const isBusy = busyId === svc.id;
                  return (
                    <TableRow
                      key={svc.id}
                      className="border-[#EFE6DE] hover:bg-[#FAF6F1]/60"
                    >
                      <TableCell className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={svc.image}
                            alt={svc.serviceName}
                            className="size-11 shrink-0 rounded-xl bg-[#F3E6DD] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-[#2B2420]">
                              {svc.serviceName}
                            </p>
                            <p className="truncate text-xs text-[#8A7E75]">
                              {svc.category}
                            </p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        <p className="text-sm font-semibold text-[#2B2420]">
                          ${svc.price}
                        </p>
                        <p className="inline-flex items-center gap-1 text-xs text-[#8A7E75]">
                          <Clock className="size-3" />
                          {svc.duration} min
                        </p>
                      </TableCell>

                      <TableCell className="px-4 py-3.5">
                        {svc.status === "active" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5F4EC] px-2.5 py-1 text-xs font-medium text-[#227A4B]">
                            <span className="size-1.5 rounded-full bg-[#227A4B]" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF1D6] px-2.5 py-1 text-xs font-medium text-[#9A6E1B]">
                            <span className="size-1.5 rounded-full bg-[#C99224]" />
                            Inactive
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => openEditDialog(svc)}
                            className="h-8 rounded-full border-[#E3DAD0] px-3 text-xs text-[#2B2420]"
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(svc)}
                            className="h-8 rounded-full border-[#E3DAD0] px-3 text-xs text-[#2B2420]"
                          >
                            {isBusy ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <>
                                <Power className="size-3.5" />
                                {svc.status === "active"
                                  ? "Deactivate"
                                  : "Activate"}
                              </>
                            )}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(svc)}
                            className="h-8 rounded-full border-[#F2C9C9] bg-[#FCECEC] px-2.5 text-xs text-[#B43C3C] hover:bg-[#F9DADA]"
                            aria-label={`Delete ${svc.serviceName}`}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Edit Service Dialog */}
      <Dialog
        open={Boolean(editTarget)}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className={cn("rounded-3xl bg-white sm:max-w-lg", sansFont)}>
          <DialogHeader>
            <DialogTitle className="font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
              Edit Service
            </DialogTitle>
            <DialogDescription className="text-xs text-[#8A7E75]">
              Update service details or upload a new ImgBB photo.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Service Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="h-10 rounded-xl border-[#E3DAD0]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Category</Label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E3DAD0] bg-white px-3 text-sm"
                >
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Price ($)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="1"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    required
                    className="h-10 rounded-xl border-[#E3DAD0]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Mins</Label>
                  <Input
                    type="number"
                    min="5"
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    required
                    className="h-10 rounded-xl border-[#E3DAD0]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Replace Image (Optional ImgBB Upload)
              </Label>
              <Input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleEditImageFile}
                disabled={isUploadingEditImg}
                className="h-10 rounded-xl border-[#E3DAD0] pt-1.5 text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Description</Label>
              <Textarea
                rows={3}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                required
                className="rounded-xl border-[#E3DAD0]"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditTarget(null)}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSavingEdit || isUploadingEditImg}
                className="rounded-full bg-[#B85C38] text-white hover:bg-[#A04E2E]"
              >
                {isSavingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className={cn("rounded-3xl bg-white sm:max-w-md", sansFont)}>
          <DialogHeader>
            <DialogTitle className="font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
              Delete Service?
            </DialogTitle>
            <DialogDescription className="text-xs text-[#8A7E75]">
              Are you sure you want to permanently remove{" "}
              <strong className="text-[#2B2420]">
                {deleteTarget?.serviceName}
              </strong>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="rounded-full"
            >
              Keep Service
            </Button>
            <Button
              type="button"
              onClick={handleConfirmDelete}
              disabled={Boolean(busyId)}
              className="rounded-full bg-[#B43C3C] text-white hover:bg-[#992F2F]"
            >
              Delete Service
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
