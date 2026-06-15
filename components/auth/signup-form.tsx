"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { toast } from "sonner";
import { signupSchema } from "@/lib/validations/auth";
import type { z } from "zod";
import { registerUser } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Form = z.infer<typeof signupSchema>;

function firstErrorMessage(err: Record<string, string[] | undefined> | undefined) {
  if (!err) return null;
  if (err._form?.[0]) return err._form[0];
  for (const key of Object.keys(err)) {
    if (key === "_form") continue;
    const msgs = err[key];
    if (msgs?.length) return msgs[0];
  }
  return null;
}

export function SignupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(data: Form) {
    setLoading(true);
    let res: Awaited<ReturnType<typeof registerUser>>;
    try {
      res = await registerUser(data);
    } catch {
      setLoading(false);
      toast.error("Something went wrong. Try again.");
      return;
    }
    setLoading(false);

    if ("error" in res && res.error) {
      const flat = res.error as Record<string, string[] | undefined>;
      const msg =
        firstErrorMessage(flat) ?? "Could not create account";
      toast.error(msg);
      if (flat._form?.[0]) setError("root", { message: flat._form[0] });
      if (flat.email) setError("email", { message: flat.email[0] });
      if (flat.name) setError("name", { message: flat.name[0] });
      if (flat.password) setError("password", { message: flat.password[0] });
      return;
    }

    toast.success("Account created");
    const email = data.email.toLowerCase().trim();
    const sign = await signIn("credentials", {
      email,
      password: data.password,
      redirect: false,
    });
    if (sign?.error) {
      toast.message("Account created — please sign in.");
      router.push("/login");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm text-muted-foreground">Name</label>
        <Input autoComplete="name" {...register("name")} />
        {errors.name && (
          <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm text-muted-foreground">Email</label>
        <Input type="email" autoComplete="email" {...register("email")} />
        {errors.email && (
          <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm text-muted-foreground">
          Password
        </label>
        <Input type="password" autoComplete="new-password" {...register("password")} />
        {errors.password && (
          <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>
        )}
      </div>
      {errors.root && (
        <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating…" : "Create account"}
      </Button>
    </form>
  );
}
