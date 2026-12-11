"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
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

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <Card className="w-full rounded-xl py-6 shadow-sm">
      <CardHeader className="px-6 pb-2">
        <CardTitle className="font-semibold tracking-tight">
          Create an account
        </CardTitle>
        <CardDescription>
          Book upcoming events and keep all your tickets in one place.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col px-6">
        <form className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reg-name">
              Full name
            </Label>
            <Input
              id="reg-name"
              type="text"
              autoComplete="name"
              placeholder="Maya Lin"
              className="h-10"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reg-email">
              Email
            </Label>
            <Input
              id="reg-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-10"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="reg-password">
              Password
            </Label>
            <div className="relative flex items-center">
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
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
          </div>

          <Button type="submit" size="lg" className="mt-auto h-10 w-full">
            Create Account
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
