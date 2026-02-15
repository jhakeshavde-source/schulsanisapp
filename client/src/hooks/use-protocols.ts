import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertProtocol, Protocol } from "@shared/schema";

export function useProtocols() {
  return useQuery({
    queryKey: [api.protocols.list.path],
    queryFn: async () => {
      const res = await fetch(api.protocols.list.path);
      if (!res.ok) throw new Error("Failed to fetch protocols");
      return await res.json();
    },
  });
}

export function useProtocol(id: number) {
  return useQuery({
    queryKey: [api.protocols.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.protocols.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch protocol");
      return await res.json();
    },
    enabled: !!id,
  });
}

export function useCreateProtocol() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertProtocol) => {
      const res = await fetch(api.protocols.create.path, {
        method: api.protocols.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create protocol");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.protocols.list.path] });
    },
  });
}
