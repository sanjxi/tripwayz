import { cn } from "@/lib/cn";

export function GlassCard({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur-xl",
        "dark:border-white/10 dark:bg-black/20",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
