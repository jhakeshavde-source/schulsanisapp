import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertUser, type User } from "@shared/schema"; // Ideally from routes but schema export is cleaner for types sometimes
import { api as apiRoutes } from "@shared/routes"; // Use the routes manifest for paths

// We need to define types locally if not exported from shared/routes properly or infer them
// For now, I will use the types from the schema which match the API
type LoginCredentials = Pick<InsertUser, "username" | "password">;

export function useAuth() {
  const queryClient = useQueryClient();

  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/user"],
    queryFn: async () => {
      try {
        const res = await fetch(apiRoutes.auth.me.path);
        if (res.status === 401) return null;
        if (!res.ok) throw new Error("Failed to fetch user");
        return await res.json() as User;
      } catch (err) {
        console.error("Auth query error:", err);
        return null;
      }
    },
    retry: false,
    staleTime: Infinity,
  });

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const res = await fetch(apiRoutes.auth.login.path, {
        method: apiRoutes.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Login failed");
      }
      return await res.json() as User;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["/api/user"], user);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await fetch(apiRoutes.auth.logout.path, { method: apiRoutes.auth.logout.method });
    },
    onSuccess: () => {
      queryClient.setQueryData(["/api/user"], null);
      window.location.href = "/"; // Force redirect to login
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const res = await fetch(apiRoutes.auth.register.path, {
        method: apiRoutes.auth.register.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Registration failed");
      }
      return await res.json() as User;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["/api/user"], user);
    },
  });

  return {
    user,
    isLoading,
    error,
    login: loginMutation,
    logout: logoutMutation,
    register: registerMutation,
  };
}
