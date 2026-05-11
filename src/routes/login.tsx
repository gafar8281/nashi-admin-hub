import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Gem, Lock, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Nashi Gold Admin" },
      { name: "description", content: "Sign in to the Nashi Gold Jewellery admin dashboard." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (auth.isAuthenticated) navigate({ to: "/dashboard" });
  }, [auth.isAuthenticated, navigate]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Please enter both username and password.");
      return;
    }
    const ok = auth.login(username.trim(), password);
    if (!ok) {
      setError("Invalid credentials. Try admin / admin.");
      return;
    }
    toast.success("Welcome back");
    navigate({ to: "/dashboard" });
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-background">
      <section className="hidden lg:flex relative overflow-hidden bg-accent text-accent-foreground p-12 flex-col justify-between">
        <div className="flex items-center gap-3">
          {/* <div className="h-10 w-10 rounded-full bg-primary grid place-items-center">
            <Gem className="h-5 w-5 text-primary-foreground" />
          </div> */}
          <span className="font-display text-xl">Nashi Gold</span>
        </div>
        <div className="space-y-4 max-w-md">
          <h1 className="font-display text-5xl leading-tight">
            Crafted in gold.
            <br />
            <span className="text-primary">Managed with care.</span>
          </h1>
          <p className="text-base opacity-80">
            The administrative home for everything that keeps Nashi Gold running — your
            people, their performance, and the moments worth announcing.
          </p>
        </div>
        <p className="text-xs opacity-60">© {new Date().getFullYear()} Nashi Gold Jewellery</p>
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 -bottom-32 h-96 w-96 rounded-full"
          style={{ background: "radial-gradient(circle, var(--primary) 0%, transparent 60%)", opacity: 0.25 }}
        />
      </section>

      <section className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-full bg-primary grid place-items-center">
              <Gem className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl">Nashi Gold</span>
          </div>
          <h2 className="font-display text-3xl">Welcome back</h2>
          <p className="text-muted-foreground mt-2 text-sm">
            Sign in to manage your team and operations.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="username"
                  className="pl-9"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  className="pl-9"
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full">Sign in</Button>

            {/* <p className="text-xs text-muted-foreground text-center">
              Demo credentials — username: <strong>admin</strong>, password: <strong>admin</strong>
            </p> */}
          </form>
        </div>
      </section>
    </main>
  );
}
