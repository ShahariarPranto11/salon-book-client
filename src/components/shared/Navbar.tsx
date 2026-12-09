"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, Scissors, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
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

const services = [
  {
    title: "Haircut & Styling",
    href: "/services/haircut",
    description: "Cuts, blowouts and styling for every look.",
  },
  {
    title: "Hair Coloring",
    href: "/services/coloring",
    description: "Highlights, balayage and full color.",
  },
  {
    title: "Nails",
    href: "/services/nails",
    description: "Manicures, pedicures and nail art.",
  },
  {
    title: "Facial & Skincare",
    href: "/services/facial",
    description: "Treatments that refresh and restore.",
  },
];

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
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
        <NavigationMenu className={cn("hidden md:flex", sansFont)}>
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
              <NavigationMenuTrigger className={navItemClass("/services")}>
                Browse Services
              </NavigationMenuTrigger>
              <NavigationMenuContent
                className={cn("w-[420px] bg-[#FAF6F1] p-2", sansFont)}
              >
                <ul className="grid grid-cols-2 gap-1">
                  {services.map((service) => (
                    <li key={service.href}>
                      <NavigationMenuLink
                        render={<Link href={service.href} />}
                        className="flex-col items-start gap-1 hover:bg-[#F1E9E0] focus:bg-[#F1E9E0]"
                      >
                        <span className="font-medium text-[#2B2420]">
                          {service.title}
                        </span>
                        <span className="text-xs leading-snug text-[#8A7E75]">
                          {service.description}
                        </span>
                      </NavigationMenuLink>
                    </li>
                  ))}
                  <li className="col-span-2">
                    <NavigationMenuLink
                      render={<Link href="/services" />}
                      className="justify-center font-medium text-[#B85C38] hover:bg-[#F1E9E0] focus:bg-[#F1E9E0]"
                    >
                      View all services <ArrowRight />
                    </NavigationMenuLink>
                  </li>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink
                render={<Link href="/about" />}
                active={isActive("/about")}
                className={navItemClass("/about")}
              >
                About
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        {/* Desktop actions */}
        <div className={cn("hidden items-center gap-3 md:flex", sansFont)}>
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
        <div className={cn("flex items-center gap-1 md:hidden", sansFont)}>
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
                  <Logo />
                </SheetTitle>
              </SheetHeader>

              <div className={cn("flex flex-col gap-1 px-4", sansFont)}>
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

                <p className="px-3 pt-3 pb-1 text-xs font-semibold tracking-wider text-[#8A7E75] uppercase">
                  Browse Services
                </p>
                {services.map((service) => (
                  <SheetClose
                    key={service.href}
                    nativeButton={false}
                    render={
                      <Link
                        href={service.href}
                        className={cn(
                          "rounded-lg px-3 py-2 text-sm hover:bg-[#F1E9E0]",
                          isActive(service.href)
                            ? "text-[#B85C38]"
                            : "text-[#2B2420]"
                        )}
                      />
                    }
                  >
                    {service.title}
                  </SheetClose>
                ))}

                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      href="/about"
                      className={cn(
                        "mt-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-[#F1E9E0]",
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
