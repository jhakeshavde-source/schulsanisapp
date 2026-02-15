import { Server as SocketServer } from "socket.io";
import type { Server } from "http";
import type { User } from "@shared/schema";

export function setupWebSockets(server: Server) {
  const io = new SocketServer(server, {
    path: "/socket.io",
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    socket.on("join", (user: User) => {
      if (user.role === "admin" || user.role === "paramedic") {
        socket.join("paramedics");
      }
    });

    socket.on("new-alert", (alert: any) => {
      // Broadcast to all paramedics/admins
      io.to("paramedics").emit("alert-received", alert);
    });
  });

  return io;
}
