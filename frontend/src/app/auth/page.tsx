import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";

export default function AuthPage() {
  return (
    <div className="flex flex-1 flex-col items-center px-4 py-12">
      <div className="flex w-full max-w-md flex-col gap-4">
        <Tabs defaultValue="login" className="w-full gap-4">
          <TabsList className="grid w-full grid-cols-2 gap-1 rounded-lg border border-border bg-muted p-1 group-data-horizontal/tabs:h-auto">
            <TabsTrigger
              value="login"
              className="h-auto rounded-md px-4 py-2 text-sm font-medium data-active:bg-background data-active:text-foreground data-active:shadow-sm"
            >
              Login
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="h-auto rounded-md px-4 py-2 text-sm font-medium data-active:bg-background data-active:text-foreground data-active:shadow-sm"
            >
              Register
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <LoginForm />
          </TabsContent>

          <TabsContent value="register">
            <RegisterForm />
          </TabsContent>
        </Tabs>

        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/"
            className="underline underline-offset-4 transition-colors hover:text-foreground"
          >
            Browse events without signing in
          </Link>
        </p>
      </div>
    </div>
  );
}
