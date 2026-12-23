import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "md" | "sm" | "icon";

const VARIANTS: Record<Variant, string> = {
  // The single action color: ember amber fill with dark ink.
  primary:
    "bg-accent text-accent-ink font-semibold can-hover:brightness-110 active:brightness-95 disabled:bg-raised disabled:text-ink-3",
  secondary:
    "bg-raised text-ink border border-ctl can-hover:border-ink-3 active:bg-line disabled:text-ink-3 disabled:border-line",
  ghost: "text-ink-2 can-hover:text-ink can-hover:bg-raised active:bg-line disabled:text-ink-3",
  // Red only for actions that destroy something.
  danger:
    "bg-danger text-danger-ink font-semibold can-hover:brightness-110 active:brightness-95 disabled:bg-raised disabled:text-ink-3",
};

const SIZES: Record<Size, string> = {
  md: "min-h-11 px-4 text-base",
  sm: "min-h-9 px-3 text-sm",
  icon: "size-11 shrink-0",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = "secondary", size = "md", className, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex select-none items-center justify-center gap-2 rounded-ctl transition-[background-color,border-color,color,filter,transform] duration-fast active:scale-[0.97] disabled:active:scale-100",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    />
  );
});
