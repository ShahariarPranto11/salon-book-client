import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const sansFont = "[font-family:ui-sans-serif,system-ui,sans-serif]";

export function AdminSectionPlaceholder({
  title,
  subtitle,
  description,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-3xl font-medium tracking-tight text-[#2B2420] sm:text-4xl">
          {title}
        </h1>
        <p className={cn("mt-1 text-sm text-[#8A7E75]", sansFont)}>
          {subtitle}
        </p>
      </div>

      <Card
        className={cn(
          "items-center gap-0 rounded-3xl border border-[#EAE0D6] bg-white px-6 py-16 text-center ring-0 sm:px-10",
          sansFont
        )}
      >
        <span className="flex size-14 items-center justify-center rounded-2xl bg-[#F3E6DD] text-[#B85C38]">
          <Icon className="size-6" />
        </span>

        <Badge
          variant="outline"
          className="mt-5 h-6 border-[#E3DAD0] bg-[#FAF6F1] px-3 text-[11px] font-medium text-[#B85C38]"
        >
          Backend API Pending
        </Badge>

        <h2 className="mt-4 font-[Playfair_Display,serif] text-2xl font-medium text-[#2B2420]">
          {title} UI Ready for Integration
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6F635B]">
          {description}
        </p>

        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/dashboard/admin" />}
          className="mt-7 h-10 rounded-full border-[#E3DAD0] bg-white px-6 text-xs font-medium text-[#2B2420] hover:border-[#B85C38] hover:bg-[#FAF6F1] hover:text-[#B85C38]"
        >
          <ArrowLeft className="size-3.5 text-[#B85C38]" />
          Back to Overview
        </Button>
      </Card>
    </div>
  );
}
