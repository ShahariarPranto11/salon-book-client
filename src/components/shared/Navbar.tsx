"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, Scissors, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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

function Logo({ className, ...props }: Omit<React.ComponentProps<typeof Link>, "href">) {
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
        "text-[#B85C38] after:absolute after:bottom-0.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-[#B85C38]"
    );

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
                        isActive("/") ? "text-[#B85C38]" : "text-[#2B2420]"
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
                          : "text-[#2B2420]"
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
                        isActive("/about") ? "text-[#B85C38]" : "text-[#2B2420]"
                      )}
                    />
                  }
                >
                  About
                </SheetClose>

                <Separator className="my-4 bg-[#EDE6DE]" />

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
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
