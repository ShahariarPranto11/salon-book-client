"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  LogOut,
  Menu,
  Scissors,
  Search,
} from "lucide-react";

import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/toast";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

function getInitials(name?: string | null) {
  if (!name?.trim()) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatRole(role?: string | null) {
  if (!role || role === "user") return "Customer";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function Logo({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Link>, "href">) {
  return (
    <Link
      href="/"
      aria-label="SalonBook home"
      className={cn("flex items-center gap-2", className)}
      {...props}
    >
      <Scissors
        className="size-6 -scale-x-100 text-[#B85C38]"
        strokeWidth={1.75}
      />
      <span className="text-2xl tracking-tight text-[#2B2420]">
        Salon<span className="text-[#B85C38]">Book</span>
      </span>
    </Link>
  );
}

const Navbar = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = session?.user;
  const initials = getInitials(user?.name);
  const roleLabel = formatRole(user?.role);
  const dashboardHref =
    user?.role === "admin" ? "/dashboard/admin" : "/dashboard/user";
  const dashboardLabel =
    user?.role === "admin" ? "Admin Dashboard" : "Dashboard";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Shared look for top-level nav items: no background, terracotta + underline when active.
  const navItemClass = (href: string) =>
    cn(
      "relative h-9 rounded-none bg-transparent px-0 text-sm font-medium text-[#2B2420]",
      "hover:bg-transparent hover:text-[#B85C38] focus:bg-transparent",
      "data-popup-open:bg-transparent data-popup-open:text-[#B85C38]",
      "data-open:bg-transparent data-open:hover:bg-transparent",
      isActive(href) &&
        "text-[#B85C38] after:absolute after:bottom-0.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-[#B85C38]",
    );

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
    <header className="sticky top-0 z-50 w-full border-b border-[#EDE6DE] bg-[#FAF6F1]/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-12">
        <Logo />

        {/* Desktop navigation */}
        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList className="gap-10">
            <NavigationMenuItem>
              <NavigationMenuLink
                render={<Link href="/" />}
                active={isActive("/")}
                className={navItemClass("/")}
              >
                Home
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavigationMenuItem>
              {/* Dropdown not built yet: links straight to /services for now */}
              <NavigationMenuLink
                render={<Link href="/services" />}
                active={isActive("/services")}
                className={navItemClass("/services")}
              >
                Browse Services
                <ChevronDown className="size-4" />
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink
                render={<Link href="/#about" />}
                active={isActive("/about")}
                className={navItemClass("/about")}
              >
                About
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Search"
            className="rounded-full text-[#2B2420] hover:bg-[#F1E9E0]"
          >
            <Search className="size-5" />
          </Button>

          {isPending ? (
            <div className="flex items-center gap-2.5 pl-1">
              <Skeleton className="size-9 rounded-full bg-[#EDE3DA]" />
              <Skeleton className="h-4 w-24 rounded-full bg-[#EDE3DA]" />
            </div>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className={cn(
                  "group flex cursor-pointer items-center gap-2.5 rounded-full py-1 pr-2.5 pl-1 transition-colors outline-none hover:bg-[#F1E9E0] focus-visible:ring-2 focus-visible:ring-[#B85C38]/30 data-popup-open:bg-[#F1E9E0]",
                  sansFont,
                )}
              >
                <Avatar className="size-9 after:border-[#E7D8CC]">
                  {user.image && (
                    <AvatarImage src={user.image} alt={user.name || "User"} />
                  )}
                  <AvatarFallback className="bg-[#F3E6DD] text-xs font-semibold text-[#B85C38]">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="max-w-32 truncate text-sm font-medium text-[#2B2420]">
                  {user.name}
                </span>
                <ChevronDown className="size-4 text-[#8A7E75] transition-transform duration-200 group-data-popup-open:rotate-180" />
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                sideOffset={10}
                className={cn(
                  "w-60 rounded-2xl border border-[#EAE0D6] bg-white p-2 shadow-xl shadow-[#2B2420]/10 ring-0",
                  sansFont,
                )}
              >
                {/* User info header */}
                <div className="flex items-center gap-3 px-2.5 py-2">
                  <Avatar size="lg" className="after:border-[#E7D8CC]">
                    {user.image && (
                      <AvatarImage src={user.image} alt={user.name || "User"} />
                    )}
                    <AvatarFallback className="bg-[#F3E6DD] text-xs font-semibold text-[#B85C38]">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#2B2420]">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-[#8A7E75]">
                      {roleLabel}
                    </p>
                  </div>
                </div>

                <DropdownMenuSeparator className="my-1.5 bg-[#EFE6DE]" />

                <DropdownMenuItem
                  render={<Link href={dashboardHref} />}
                  className="cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#2B2420] focus:bg-[#F3E6DD] focus:text-[#2B2420]"
                >
                  <LayoutGrid className="size-4 text-[#B85C38]" />
                  {dashboardLabel}
                </DropdownMenuItem>

                <DropdownMenuItem
                  disabled={isSigningOut}
                  onClick={handleLogout}
                  className="mt-0.5 cursor-pointer gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#C0463C] focus:bg-[#FCECEC] focus:text-[#B43C3C]"
                >
                  <LogOut className="size-4 text-[#C0463C]" />
                  {isSigningOut ? "Logging out..." : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button
                variant="outline"
                nativeButton={false}
                render={<Link href="/signin" />}
                className="h-9 rounded-full border-[#E3DAD0] bg-white px-5 text-[#2B2420] hover:border-[#B85C38] hover:bg-white hover:text-[#B85C38]"
              >
                Sign In
              </Button>
              <Button
                nativeButton={false}
                render={<Link href="/signup" />}
                className="group h-10 rounded-full bg-[#B85C38] px-6 text-white shadow-sm hover:bg-[#A04E2E]"
              >
                Sign Up
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Button>
            </>
          )}
        </div>

        {/* Mobile navigation */}
        <div className="flex items-center gap-1 md:hidden">
          <Button
            variant="ghost"
            size="icon-lg"
            aria-label="Search"
            className="rounded-full text-[#2B2420] hover:bg-[#F1E9E0]"
          >
            <Search className="size-5" />
          </Button>
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label="Open menu"
                  className="rounded-full text-[#2B2420] hover:bg-[#F1E9E0]"
                />
              }
            >
              <Menu className="size-6" />
            </SheetTrigger>
            <SheetContent side="right" className="bg-[#FAF6F1]">
              <SheetHeader>
                <SheetTitle className="font-[inherit]">
                  {/* Closes the menu when tapping the logo */}
                  <SheetClose nativeButton={false} render={<Logo />} />
                </SheetTitle>
              </SheetHeader>

              <div className="flex flex-col gap-1 px-4">
                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      href="/"
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F1E9E0]",
                        isActive("/") ? "text-[#B85C38]" : "text-[#2B2420]",
                      )}
                    />
                  }
                >
                  Home
                </SheetClose>

                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      href="/services"
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F1E9E0]",
                        isActive("/services")
                          ? "text-[#B85C38]"
                          : "text-[#2B2420]",
                      )}
                    />
                  }
                >
                  Browse Services
                </SheetClose>

                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      href="/#about"
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F1E9E0]",
                        isActive("/about")
                          ? "text-[#B85C38]"
                          : "text-[#2B2420]",
                      )}
                    />
                  }
                >
                  About
                </SheetClose>

                <Separator className="my-4 bg-[#EDE6DE]" />

                {user ? (
                  <div className={cn("flex flex-col gap-2", sansFont)}>
                    <div className="flex items-center gap-3 rounded-xl bg-white/80 p-3 ring-1 ring-[#EAE0D6]">
                      <Avatar size="lg" className="after:border-[#E7D8CC]">
                        {user.image && (
                          <AvatarImage
                            src={user.image}
                            alt={user.name || "User"}
                          />
                        )}
                        <AvatarFallback className="bg-[#F3E6DD] text-xs font-semibold text-[#B85C38]">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#2B2420]">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-[#8A7E75]">
                          {roleLabel}
                        </p>
                      </div>
                    </div>

                    <SheetClose
                      nativeButton={false}
                      render={
                        <Link
                          href={dashboardHref}
                          className="flex items-center gap-2.5 rounded-xl bg-[#F3E6DD] px-3.5 py-2.5 text-sm font-medium text-[#2B2420] transition-colors hover:bg-[#ECDBCE]"
                        />
                      }
                    >
                      <LayoutGrid className="size-4 text-[#B85C38]" />
                      {dashboardLabel}
                    </SheetClose>

                    <SheetClose
                      render={
                        <button
                          type="button"
                          disabled={isSigningOut}
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#C0463C] transition-colors hover:bg-[#FCECEC] disabled:opacity-50"
                        />
                      }
                    >
                      <LogOut className="size-4" />
                      {isSigningOut ? "Logging out..." : "Logout"}
                    </SheetClose>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <SheetClose
                      nativeButton={false}
                      render={
                        <Button
                          variant="outline"
                          nativeButton={false}
                          render={<Link href="/signin" />}
                          className="h-10 rounded-full border-[#E3DAD0] bg-white text-[#2B2420] hover:bg-white hover:text-[#B85C38]"
                        />
                      }
                    >
                      Sign In
                    </SheetClose>
                    <SheetClose
                      nativeButton={false}
                      render={
                        <Button
                          nativeButton={false}
                          render={<Link href="/signup" />}
                          className="h-10 rounded-full bg-[#B85C38] text-white hover:bg-[#A04E2E]"
                        />
                      }
                    >
                      Sign Up <ArrowRight />
                    </SheetClose>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
