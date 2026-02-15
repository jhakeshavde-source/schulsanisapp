import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Auth (Passport)
  setupAuth(app);

  // === Protocols ===
  app.get(api.protocols.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    // Students typically shouldn't see protocols, only Admins/Paramedics
    if (req.user!.role === 'student') return res.status(403).send();
    
    const protocols = await storage.listProtocols();
    res.json(protocols);
  });

  app.post(api.protocols.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (req.user!.role === 'student') return res.status(403).send();

    try {
      const input = api.protocols.create.input.parse(req.body);
      // Ensure createdBy is set to current user
      const protocol = await storage.createProtocol({ ...input, createdBy: req.user!.id });
      res.status(201).json(protocol);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.protocols.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    if (req.user!.role === 'student') return res.status(403).send();

    const protocol = await storage.getProtocol(Number(req.params.id));
    if (!protocol) return res.status(404).json({ message: "Protocol not found" });
    res.json(protocol);
  });

  // === Alerts ===
  app.get(api.alerts.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    
    const alerts = await storage.listAlerts();
    
    // Students only see their own alerts
    if (req.user!.role === 'student') {
      return res.json(alerts.filter(a => a.studentId === req.user!.id));
    }
    
    res.json(alerts);
  });

  app.post(api.alerts.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    
    try {
      const input = api.alerts.create.input.parse(req.body);
      const alert = await storage.createAlert({ ...input, studentId: req.user!.id });
      
      // Notify paramedics via WebSocket
      const io = req.app.get("io");
      if (io) {
        io.to("paramedics").emit("alert-received", {
          ...alert,
          student: req.user
        });
      }
      
      res.status(201).json(alert);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });
  
  app.patch(api.alerts.updateStatus.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send();
    // Students can't resolve alerts, only Paramedics/Admins
    if (req.user!.role === 'student') return res.status(403).send();

    const { status } = req.body;
    const updated = await storage.updateAlertStatus(Number(req.params.id), status);
    res.json(updated);
  });

  // === User Management (Admin only) ===
  app.get(api.users.list.path, async (req, res) => {
    if (!req.isAuthenticated() || req.user!.role !== 'admin') return res.status(403).send();
    const users = await storage.listUsers();
    res.json(users);
  });

  app.post(api.users.create.path, async (req, res) => {
    // Only admins can create accounts via this endpoint
    // NOTE: Public registration is handled by /api/register in auth.ts (for students)
    if (!req.isAuthenticated() || req.user!.role !== 'admin') return res.status(403).send();
    
    try {
      const input = api.users.create.input.parse(req.body);
      const user = await storage.createUser(input);
      res.status(201).json(user);
    } catch (err) {
      // Check for duplicate username
      return res.status(400).json({ message: "Could not create user. Username might be taken." });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
