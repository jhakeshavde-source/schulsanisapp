import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  LogOut, 
  Ambulance, 
  Bell 
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  if (!user) return null;

  const navItems = [
    {
      label: "Übersicht",
      href: "/",
      icon: LayoutDashboard,
      roles: ["student", "paramedic", "admin"]
    },
    {
      label: "Notrufe",
      href: "/alerts",
      icon: Bell,
      roles: ["paramedic", "admin"]
    },
    {
      label: "Protokolle",
      href: "/protocols",
      icon: FileText,
      roles: ["paramedic", "admin"]
    },
    {
      label: "Benutzer",
      href: "/users",
      icon: Users,
      roles: ["admin"]
    }
  ];

  return (
    <aside className="flex h-screen w-64 flex-col border-r bg-white shadow-sm">
      <div className="flex h-16 items-center border-b px-6">
        <Ambulance className="mr-2 h-6 w-6 text-primary" />
        <span className="text-lg font-bold tracking-tight">Schulsanitäter</span>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            if (!item.roles.includes(user.role)) return null;
            
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href}>
                <div className={cn(
                  "flex cursor-pointer items-center rounded-md px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-primary/10 text-primary shadow-sm" 
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}>
                  <item.icon className={cn("mr-3 h-5 w-5", isActive ? "text-primary" : "text-slate-400")} />
                  {item.label}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t p-4">
        <div className="flex items-center gap-3 px-2 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500 capitalize">{user.role}</p>
          </div>
          <button 
            onClick={() => logout.mutate()}
            className="rounded-full p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
            title="Abmelden"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
