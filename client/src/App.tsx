import { Switch, Route, Router as WouterRouter } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Protocols from "@/pages/Protocols";
import CreateProtocol from "@/pages/CreateProtocol";
import Users from "@/pages/Users";
import { Sidebar } from "@/components/Sidebar";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/hooks/use-auth";

function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  // Use auth hook just to ensure user is loaded, ProtectedRoute handles actual protection logic
  useAuth();
  
  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

function RouterContent() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />

      {/* Protected Routes Wrapper */}
      <Route path="/">
        <AuthenticatedLayout>
          <Switch>
            <ProtectedRoute path="/" component={Dashboard} />
            <ProtectedRoute path="/alerts" component={Dashboard} allowedRoles={["paramedic", "admin"]} />
            <ProtectedRoute path="/protocols" component={Protocols} allowedRoles={["paramedic", "admin"]} />
            <ProtectedRoute path="/protocols/new" component={CreateProtocol} allowedRoles={["paramedic", "admin"]} />
            {/* Protocol detail view could go here: /protocols/:id */}
            <ProtectedRoute path="/users" component={Users} allowedRoles={["admin"]} />
            <Route component={NotFound} />
          </Switch>
        </AuthenticatedLayout>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <RouterContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
