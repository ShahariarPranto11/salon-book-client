"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Calendar,
  CreditCard,
  LayoutGrid,
  LogOut,
  Menu,
  Plus,
  Scissors,
  User,
  Users,
} from "lucide-react";

import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role?: string | null;
}

const navItems = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutGrid },
  { label: "Manage Services", href: "/dashboard/admin/services", icon: Scissors },
  { label: "Add Service", href: "/dashboard/admin/services/new", icon: Plus },
  {
    label: "Manage Appointments",
    href: "/dashboard/admin/appointments",
    icon: Calendar,
  },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: CreditCard,
  },
  { label: "My Profile", href: "/dashboard/admin/profile", icon: User },
];

function getInitials(name?: string | null) {
  if (!name?.trim()) return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function isNavItemActive(pathname: string, href: string) {
  if (href === "/dashboard/admin" || href === "/dashboard/admin/services") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function AdminSidebarContent({
  user,
  pathname,
  isSigningOut,
  onLogout,
  closeOnNavigate = false,
}: {
  user: AdminUser;
  pathname: string;
  isSigningOut: boolean;
  onLogout: () => void;
  closeOnNavigate?: boolean;
}) {
  const initials = getInitials(user.name);
  const displayName = user.name?.trim() || "Salon Admin";

  return (
    <div className="flex h-full flex-col justify-between bg-[#3A2218] px-4 py-6 text-[#FAF6F1]">
      <div>
        {/* Brand */}
        <Link
          href="/"
          aria-label="SalonBook home"
          className="flex items-center gap-2 px-2"
        >
          <Scissors
            className="size-6 -scale-x-100 text-[#C86D48]"
            strokeWidth={1.75}
          />
          <span className="text-2xl tracking-tight text-white">
            Salon<span className="text-[#C86D48]">Book</span>
          </span>
        </Link>

        {/* Nav section */}
        <p
          className={cn(
            "mt-8 px-3 text-[11px] font-semibold tracking-[0.18em] text-[#A8968B] uppercase",
            sansFont
          )}
        >
          Admin Panel
        </p>

        <nav
          aria-label="Admin navigation"
          className={cn("mt-3 space-y-1.5", sansFont)}
        >
          {navItems.map(({ label, href, icon: Icon }) => {
            const active = isNavItemActive(pathname, href);

            const linkEl = (
              <Link
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#B85C38] text-white shadow-sm"
                    : "text-[#D8C8BE] hover:bg-white/8 hover:text-white"
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );

            return closeOnNavigate ? (
              <SheetClose key={href} nativeButton={false} render={linkEl} />
            ) : (
              <div key={href}>{linkEl}</div>
            );
          })}
        </nav>
      </div>

      {/* Bottom admin card & logout */}
      <div className={cn("space-y-3 pt-6", sansFont)}>
        <Link
          href="/dashboard/admin/profile"
          className="flex items-center gap-3 rounded-2xl bg-white/8 p-3 transition-colors hover:bg-white/12"
        >
          <Avatar className="size-10 after:border-white/15">
            {user.image && (
              <AvatarImage src={user.image} alt={displayName} />
            )}
            <AvatarFallback className="bg-[#F3E6DD] text-xs font-semibold text-[#B85C38]">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {displayName}
            </p>
            <p className="truncate text-xs text-[#BDA99D]">Administrator</p>
          </div>
        </Link>

        <button
          type="button"
          disabled={isSigningOut}
          onClick={onLogout}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#D8C8BE] transition-colors hover:bg-white/8 hover:text-white disabled:opacity-50"
        >
          <LogOut className="size-4" />
          <span>{isSigningOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );
}

export function AdminShell({
  initialUser,
  children,
}: {
  initialUser: AdminUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user: AdminUser = session?.user
    ? {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        role: session.user.role,
      }
    : initialUser;

  const initials = getInitials(user.name);

  const handleLogout = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const result = await signOut();
      if (result?.error) {
        toast.add({
          title: "Sign out failed",
          description: result.error.message || "Please try again.",
          type: "error",
        });
        return;
      }
      toast.add({
        title: "Signed out",
        description: "You have been logged out successfully.",
      });
      router.push("/");
      router.refresh();
    } catch {
      toast.add({
        title: "Sign out failed",
        description: "Could not reach the server. Please try again.",
        type: "error",
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="flex min-h-svh w-full bg-[#FAF6F1]">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 lg:block">
        <AdminSidebarContent
          user={user}
          pathname={pathname}
          isSigningOut={isSigningOut}
          onLogout={handleLogout}
        />
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top utility bar */}
        <header className="flex items-center justify-between px-4 pt-5 sm:px-8 lg:justify-end lg:px-10 lg:pt-6">
          {/* Mobile menu trigger */}
          <div className="flex items-center gap-2 lg:hidden">
            <Sheet>
              <SheetTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon-lg"
                    aria-label="Open admin menu"
                    className="rounded-full border-[#E3DAD0] bg-white text-[#2B2420]"
                  />
                }
              >
                <Menu className="size-5" />
              </SheetTrigger>
              <SheetContent
                side="left"
                showCloseButton={false}
                className="w-64 border-0 bg-[#3A2218] p-0"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Admin Navigation</SheetTitle>
                </SheetHeader>
                <AdminSidebarContent
                  user={user}
                  pathname={pathname}
                  isSigningOut={isSigningOut}
                  onLogout={handleLogout}
                  closeOnNavigate
                />
              </SheetContent>
            </Sheet>
            <Link href="/" className="text-xl tracking-tight text-[#2B2420]">
              Salon<span className="text-[#B85C38]">Book</span>
            </Link>
          </div>

          {/* Right utilities: notification bell + profile avatar */}
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              aria-label="Notifications"
              onClick={() =>
                toast.add({
                  title: "Notifications",
                  description:
                    "Real-time admin notifications will connect in the backend phase.",
                })
              }
              className="relative rounded-full border-[#E7DDD4] bg-white text-[#2B2420] hover:border-[#B85C38]/50 hover:bg-[#FAF6F1]"
            >
              <Bell className="size-4" />
            </Button>

            <Link
              href="/dashboard/admin/profile"
              aria-label="Admin Profile"
              className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#B85C38]/40"
            >
              <Avatar className="size-10 after:border-[#E7D8CC]">
                {user.image && (
                  <AvatarImage src={user.image} alt={user.name || "Admin"} />
                )}
                <AvatarFallback
                  className={cn(
                    "bg-[#F3E6DD] text-xs font-semibold text-[#B85C38]",
                    sansFont
                  )}
                >
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 pt-4 pb-12 sm:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
