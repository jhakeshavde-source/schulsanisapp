import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["admin", "paramedic", "student"] }).notNull().default("student"),
  name: text("name").notNull(),
  class: text("class"), // For students
});

export const protocols = pgTable("protocols", {
  id: serial("id").primaryKey(),
  // Patient Info
  patientFirstName: text("patient_first_name").notNull(),
  patientLastName: text("patient_last_name").notNull(),
  patientClass: text("patient_class").notNull(),
  
  // Paramedic Info
  paramedicNames: text("paramedic_names").notNull(), // Comma separated or JSON
  
  // Incident Info
  date: text("date").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  
  // Medical Info
  type: text("type", { enum: ["illness", "accident"] }).notNull(),
  
  // Illness specifics
  illnessDetails: jsonb("illness_details").$type<{
    pain?: "none" | "medium" | "strong";
    breathing?: "spontaneous" | "shortness_of_breath" | "hyperventilation";
    circulation?: { pulse?: string; bloodPressure?: string };
    other?: string;
  }>(),
  
  // Accident specifics
  accidentDetails: jsonb("accident_details").$type<{
    context?: "sport" | "class" | "break" | "way_to_school" | "other";
    injuryType?: "bruise" | "wound" | "fracture" | "other";
    description?: string;
    bodyPart?: string[]; // Array of body parts
  }>(),
  
  // Measures
  measures: jsonb("measures").$type<{
    care?: boolean;
    plaster?: boolean;
    bandage?: boolean;
    cooling?: boolean;
    parentsInformed?: boolean;
    letterSent?: boolean;
    doctorRecommended?: boolean;
    emergencyCall?: boolean;
    other?: string;
  }>(),
  
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const alerts = pgTable("alerts", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => users.id),
  location: text("location").notNull(),
  description: text("description"),
  status: text("status", { enum: ["open", "in_progress", "resolved"] }).notNull().default("open"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertProtocolSchema = createInsertSchema(protocols).omit({ id: true, createdAt: true, createdBy: true });
export const insertAlertSchema = createInsertSchema(alerts).omit({ id: true, createdAt: true, status: true, studentId: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Protocol = typeof protocols.$inferSelect;
export type InsertProtocol = z.infer<typeof insertProtocolSchema>;
export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = z.infer<typeof insertAlertSchema>;
