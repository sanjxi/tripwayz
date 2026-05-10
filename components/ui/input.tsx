import { forwardRef } from "react";
import { cn } from "@/lib/cn";

export const Input = forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-foreground backdrop-blur",
      "placeholder:text-muted-foreground focus:border-cyan-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/30",
      "dark:border-white/10 dark:bg-black/30",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
