import { useEffect } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "./use-auth";
import { useToast } from "./use-toast";
import { useQueryClient } from "@tanstack/react-query";

let socket: Socket | null = null;

export function useNotifications() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        socket = null;
      }
      return;
    }

    if (!socket) {
      socket = io({
        path: "/socket.io",
      });

      socket.emit("join", user);

      socket.on("alert-received", (alert: any) => {
        if (user.role === "admin" || user.role === "paramedic") {
          toast({
            title: "NEUER NOTRUF!",
            description: `Ort: ${alert.location}\n${alert.description || ""}`,
            variant: "destructive",
            duration: 10000,
          });
          
          // Play a sound
          const audio = new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg");
          audio.play().catch(() => {});
          
          queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
        }
      });
    }

    return () => {
      // Don't disconnect here to keep connection across page changes
    };
  }, [user, toast, queryClient]);

  return socket;
}
