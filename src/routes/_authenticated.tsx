import { createFileRoute, Outlet, redirect, useNavigate, useRouterState, Link } from "@tanstack/react-router";
import { Bell, Gem, LayoutDashboard, LogOut, Megaphone, Moon, Sun, Users } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
// import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: () => {
    if (typeof window === "undefined") return;
    const auth = window.localStorage.getItem("nashi.auth");
    if (!auth) {
      throw redirect({ to: "/login" });
    }
  },
  component: AuthLayout,
});

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/employees", label: "Employees", icon: Users },
  { to: "/attendance", label: "Attendance", icon: Bell },
  { to: "/announcements", label: "Announcements", icon: Megaphone },
] as const;

function AppSidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    toast.success("Signed out");
    navigate({ to: "/login" });
  };

  return (
    <Sidebar collapsible="icon">
      {/* <SidebarHeader> */}
      <div className="flex items-center gap-2 px-2 py-3">
        {/* <div className="h-9 w-9 rounded-full bg-primary grid place-items-center shrink-0">
            <Gem className="h-4 w-4 text-primary-foreground" />
          </div> */}
        {/* <div className="leading-tight overflow-hidden">
            <div className="font-display text-base">Nashi Gold</div>
            <div className="text-[10px] uppercase tracking-widest opacity-60">Admin</div>
          </div> */}
      </div>
      {/* </SidebarHeader> */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Manage</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild isActive={path === item.to} tooltip={item.label}>
                    <Link to={item.to}>
                      <item.icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={onLogout} tooltip="Sign out">
              <LogOut />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function TopBar() {
  const { theme, toggle } = useTheme();
  const { username } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const current = navItems.find((n) => n.to === path);
  return (
    <header className="h-14 border-b border-border bg-card/60 backdrop-blur flex items-center px-4 gap-3 sticky top-0 z-20">
      <SidebarTrigger />
      <div className="flex-1 min-w-0">
        <h1 className="font-display text-lg truncate">{current?.label ?? "Admin"}</h1>
      </div>
      <div className="flex items-center space-x-2">
        <Sun className="h-4 w-4 text-muted-foreground" />
        <Switch id="theme-mode" checked={theme === "dark"} onCheckedChange={toggle} aria-label="Toggle theme" />
        <Moon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-border">
        <div className="h-8 w-8 rounded-full bg-primary/20 text-primary grid place-items-center text-sm font-semibold">
          {(username ?? "A").slice(0, 1).toUpperCase()}
        </div>
        <div className="leading-tight">
          <div className="text-sm font-medium">{username}</div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
            Super Admin
          </div>
        </div>
      </div>
    </header>
  );
}

function AuthLayout() {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <TopBar />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
