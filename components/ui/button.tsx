import { forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/cn";

export const Button = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "ghost" | "outline";
    asChild?: boolean;
  }
>(({ className, variant = "primary", asChild, ...props }, ref) => {
  const Comp = asChild ? Slot : "button";
  return (
  <Comp
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60 disabled:pointer-events-none disabled:opacity-50",
      variant === "primary" &&
        "bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/25 hover:brightness-110",
      variant === "ghost" &&
        "bg-transparent text-foreground hover:bg-white/10 dark:hover:bg-white/5",
      variant === "outline" &&
        "border border-white/20 bg-white/5 hover:bg-white/10 dark:border-white/15",
      className,
    )}
    {...props}
  />
  );
});
Button.displayName = "Button";
