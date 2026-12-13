"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "../hooks/useLogin";
import { type LoginFormValues, loginSchema } from "../schemas/auth.schema";

export default function LoginForm() {
  const router = useRouter();
  const loginMutation = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(values: LoginFormValues) {
    loginMutation.mutate(values, {
      onSuccess: (res) => {
        sileo.success({ title: res.message || "Signed in successfully" });
        const destination = res.data.user.role === "admin" ? "/admin" : "/";
        router.push(destination);
        router.refresh();
      },
      onError: (error) => {
        const data = error.response?.data;
        if (data?.fields) {
          for (const item of data.fields) {
            if (item.field === "email" || item.field === "password") {
              setError(item.field, { message: item.message });
            }
          }
        }
        sileo.error({ title: data?.message || "Failed to sign in" });
      },
    });
  }

  return (
    <Card className="w-full rounded-xl py-6 shadow-sm">
      <CardHeader className="px-6 pb-2">
        <CardTitle className="text-xl font-semibold tracking-tight">
          Welcome back
        </CardTitle>
        <CardDescription>
          Sign in to access your digital passes and bookings.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col px-6">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-1 flex-col gap-4"
          noValidate
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="login-email" className="text-xs font-medium">
              Email
            </Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              className="h-10"
              {...register("email")}
            />
            {errors.email ? (
              <span className="text-xs text-destructive">
                {errors.email.message}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="login-password" className="text-xs font-medium">
                Password
              </Label>
            </div>
            <div className="relative flex items-center">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                aria-invalid={Boolean(errors.password)}
                className="h-10 pr-10"
                {...register("password")}
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 p-1 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
            {errors.password ? (
              <span className="text-xs text-destructive">
                {errors.password.message}
              </span>
            ) : null}
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={loginMutation.isPending}
            className="mt-auto h-10 w-full"
          >
            {loginMutation.isPending ? "Signing In..." : "Sign In"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
