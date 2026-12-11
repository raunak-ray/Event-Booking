"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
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

export default function LoginForm() {
  const router = useRouter();
  const loginMutation = useLogin();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const fieldErrors = loginMutation.error?.response?.data?.fields ?? [];
  const getFieldError = (field: string) =>
    fieldErrors.find((item) => item.field === field)?.message;
  const errorMessage = loginMutation.error?.response?.data?.message;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loginMutation.mutate(
      { email, password },
      {
        onSuccess: () => {
          router.push("/");
          router.refresh();
        },
      },
    );
  }

  return (
    <Card className="min-h-[410px] w-full rounded-xl py-6 shadow-sm">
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
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-4"
          noValidate
        >
          {errorMessage ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {errorMessage}
            </p>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="login-email" className="text-xs font-medium">
              Email
            </Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={Boolean(getFieldError("email"))}
              className="h-10"
            />
            {getFieldError("email") ? (
              <span className="text-xs text-destructive">
                {getFieldError("email")}
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="login-password" className="text-xs font-medium">
                Password
              </Label>
              <Link
                href="#"
                className="text-xs font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative flex items-center">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(getFieldError("password"))}
                className="h-10 pr-10"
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
            {getFieldError("password") ? (
              <span className="text-xs text-destructive">
                {getFieldError("password")}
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
