"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { resetPassword } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const resetPasswordField = z.object({
  password: z.string().min(8).max(128),
});

type Form = z.infer<typeof resetPasswordField>;

export function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(resetPasswordField),
  });

  async function onSubmit(data: Form) {
    if (!token) {
      toast.error("Missing reset token");
      return;
    }
    setLoading(true);
    const res = await resetPassword({ ...data, token });
    setLoading(false);
    if ("error" in res && res.error) {
      const msg =
        (res.error as Record<string, string[]>).token?.[0] ??
        (res.error as Record<string, string[]>)._form?.[0] ??
        "Could not reset password";
      toast.error(msg);
      return;
    }
    toast.success("Password updated");
    router.push("/login");
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm text-muted-foreground">
          New password
        </label>
        <Input type="password" autoComplete="new-password" {...register("password")} />
        {errors.password && (
          <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
        )}
      </div>
      <Button type="submit" className="w-full" disabled={loading || !token}>
        {loading ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
