import { users, protocols, alerts, type User, type InsertUser, type Protocol, type InsertProtocol, type Alert, type InsertAlert } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  listUsers(): Promise<User[]>;
  
  // Protocols
  createProtocol(protocol: InsertProtocol): Promise<Protocol>;
  listProtocols(): Promise<Protocol[]>;
  getProtocol(id: number): Promise<Protocol | undefined>;
  
  // Alerts
  createAlert(alert: InsertAlert): Promise<Alert>;
  listAlerts(): Promise<(Alert & { student: User | null })[]>;
  updateAlertStatus(id: number, status: string): Promise<Alert | undefined>;
  
  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor(sessionStore: any) {
    this.sessionStore = sessionStore;
  }

  async hashPassword(password: string): Promise<string> {
    const salt = randomBytes(16).toString("hex");
    const buf = (await scryptAsync(password, salt, 64)) as Buffer;
    return `${buf.toString("hex")}.${salt}`;
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const hashedPassword = await this.hashPassword(insertUser.password);
    const [user] = await db
      .insert(users)
      .values({ ...insertUser, password: hashedPassword })
      .returning();
    return user;
  }
  
  async listUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async createProtocol(insertProtocol: InsertProtocol): Promise<Protocol> {
    const [protocol] = await db.insert(protocols).values(insertProtocol).returning();
    return protocol;
  }

  async listProtocols(): Promise<Protocol[]> {
    return db.select().from(protocols).orderBy(desc(protocols.createdAt));
  }

  async getProtocol(id: number): Promise<Protocol | undefined> {
    const [protocol] = await db.select().from(protocols).where(eq(protocols.id, id));
    return protocol;
  }

  async createAlert(insertAlert: InsertAlert): Promise<Alert> {
    const [alert] = await db.insert(alerts).values(insertAlert).returning();
    return alert;
  }

  async listAlerts(): Promise<(Alert & { student: User | null })[]> {
    return db
      .select({
        id: alerts.id,
        studentId: alerts.studentId,
        location: alerts.location,
        description: alerts.description,
        status: alerts.status,
        createdAt: alerts.createdAt,
        student: users, 
      })
      .from(alerts)
      .leftJoin(users, eq(alerts.studentId, users.id))
      .orderBy(desc(alerts.createdAt))
      .then(rows => rows.map(row => ({
        ...row,
        student: row.student 
      })));
  }
  
  async updateAlertStatus(id: number, status: string): Promise<Alert | undefined> {
    const [updated] = await db
      .update(alerts)
      .set({ status })
      .where(eq(alerts.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage(null);
