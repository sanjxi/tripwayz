"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { forgotSchema } from "@/lib/validations/auth";
import type { z } from "zod";
import { requestPasswordReset } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Form = z.infer<typeof forgotSchema>;

export function ForgotForm() {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(forgotSchema) });

  async function onSubmit(data: Form) {
    setLoading(true);
    await requestPasswordReset(data);
    setLoading(false);
    setDone(true);
    toast.success("If an account exists, we sent reset instructions.");
  }

  if (done) {
    return (
      <p className="text-center text-sm text-muted-foreground">
        Check your inbox for a reset link. You can close this tab.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm text-muted-foreground">Email</label>
        <Input type="email" autoComplete="email" {...register("email")} />
        {errors.email && (
          <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
        )}
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
