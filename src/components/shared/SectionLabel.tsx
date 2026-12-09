import { cn } from "@/lib/utils";

type SectionLabelProps = React.ComponentProps<"h2"> & {
  /** Centered label gets a line on both sides; otherwise only on the right. */
  centered?: boolean;
};

const SectionLabel = ({
  centered = false,
  className,
  children,
  ...props
}: SectionLabelProps) => {
  return (
    <h2
      className={cn(
        "flex items-center gap-3.5 [font-family:ui-sans-serif,system-ui,sans-serif] text-xs font-semibold tracking-[0.22em] text-[#8A7E75] uppercase",
        centered && "justify-center",
        className
      )}
      {...props}
    >
      {centered && (
        <span
          aria-hidden
          className="h-px w-12 bg-gradient-to-r from-transparent to-[#D6C7B9]"
        />
      )}
      <span className="inline-flex items-center gap-2 text-[#2B2420]">
        <span
          aria-hidden
          className="size-1.5 rotate-45 rounded-[1px] bg-[#B85C38]"
        />
        {children}
        {centered && (
          <span
            aria-hidden
            className="size-1.5 rotate-45 rounded-[1px] bg-[#B85C38]"
          />
        )}
      </span>
      <span
        aria-hidden
        className="h-px w-12 bg-gradient-to-l from-transparent to-[#D6C7B9]"
      />
    </h2>
  );
};

export default SectionLabel;
