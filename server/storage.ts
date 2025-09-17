import { 
  users, courses, gradingSystems, classScoreConfigs, students, studentScores, auditLogs,
  type User, type InsertUser, type Course, type InsertCourse, 
  type GradingSystem, type InsertGradingSystem, type ClassScoreConfig, type InsertClassScoreConfig,
  type Student, type InsertStudent, type StudentScore, type InsertStudentScore,
  type AuditLog, type InsertAuditLog
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsersByInstitution(institution: string): Promise<User[]>;

  // Courses
  getCoursesByTeacher(teacherId: string): Promise<Course[]>;
  getCoursesByInstitution(institution: string): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course | undefined>;
  deleteCourse(id: string): Promise<boolean>;

  // Grading Systems
  getGradingSystemsByTeacher(teacherId: string): Promise<GradingSystem[]>;
  getGradingSystemsByInstitution(institution: string): Promise<GradingSystem[]>;
  createGradingSystem(system: InsertGradingSystem): Promise<GradingSystem>;
  updateGradingSystem(id: string, system: Partial<InsertGradingSystem>): Promise<GradingSystem | undefined>;
  deleteGradingSystem(id: string): Promise<boolean>;

  // Class Score Config
  getClassScoreConfig(teacherId: string): Promise<ClassScoreConfig | undefined>;
  createOrUpdateClassScoreConfig(config: InsertClassScoreConfig): Promise<ClassScoreConfig>;

  // Students
  getStudentsByTeacher(teacherId: string): Promise<Student[]>;
  getStudentsByInstitution(institution: string): Promise<Student[]>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student | undefined>;
  deleteStudent(id: string): Promise<boolean>;

  // Student Scores
  getScoresByStudent(studentId: string): Promise<StudentScore[]>;
  createStudentScore(score: InsertStudentScore): Promise<StudentScore>;
  updateStudentScore(id: string, score: Partial<InsertStudentScore>): Promise<StudentScore | undefined>;
  deleteStudentScore(id: string): Promise<boolean>;

  // Audit Logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogs(limit?: number): Promise<AuditLog[]>;

  sessionStore: any;
}

export class DatabaseStorage implements IStorage {
  sessionStore: any;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getUsersByInstitution(institution: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.institution, institution));
  }

  // Courses
  async getCoursesByTeacher(teacherId: string): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.createdBy, teacherId));
  }

  async getCoursesByInstitution(institution: string): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.institution, institution));
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [created] = await db
      .insert(courses)
      .values(course)
      .returning();
    return created;
  }

  async updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course | undefined> {
    const [updated] = await db
      .update(courses)
      .set({ ...course, updatedAt: new Date() })
      .where(eq(courses.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteCourse(id: string): Promise<boolean> {
    const result = await db.delete(courses).where(eq(courses.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Grading Systems
  async getGradingSystemsByTeacher(teacherId: string): Promise<GradingSystem[]> {
    return await db.select().from(gradingSystems).where(eq(gradingSystems.createdBy, teacherId));
  }

  async getGradingSystemsByInstitution(institution: string): Promise<GradingSystem[]> {
    return await db.select().from(gradingSystems).where(eq(gradingSystems.institution, institution));
  }

  async createGradingSystem(system: InsertGradingSystem): Promise<GradingSystem> {
    const [created] = await db
      .insert(gradingSystems)
      .values(system)
      .returning();
    return created;
  }

  async updateGradingSystem(id: string, system: Partial<InsertGradingSystem>): Promise<GradingSystem | undefined> {
    const [updated] = await db
      .update(gradingSystems)
      .set({ ...system, updatedAt: new Date() })
      .where(eq(gradingSystems.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteGradingSystem(id: string): Promise<boolean> {
    const result = await db.delete(gradingSystems).where(eq(gradingSystems.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Class Score Config
  async getClassScoreConfig(teacherId: string): Promise<ClassScoreConfig | undefined> {
    const [config] = await db.select().from(classScoreConfigs).where(eq(classScoreConfigs.teacherId, teacherId));
    return config || undefined;
  }

  async createOrUpdateClassScoreConfig(config: InsertClassScoreConfig): Promise<ClassScoreConfig> {
    const existing = await this.getClassScoreConfig(config.teacherId);
    
    if (existing) {
      const [updated] = await db
        .update(classScoreConfigs)
        .set({ ...config, updatedAt: new Date() })
        .where(eq(classScoreConfigs.teacherId, config.teacherId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(classScoreConfigs)
        .values(config)
        .returning();
      return created;
    }
  }

  // Students
  async getStudentsByTeacher(teacherId: string): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.teacherId, teacherId));
  }

  async getStudentsByInstitution(institution: string): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.institution, institution));
  }

  async createStudent(student: InsertStudent): Promise<Student> {
    const [created] = await db
      .insert(students)
      .values(student)
      .returning();
    return created;
  }

  async updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student | undefined> {
    const [updated] = await db
      .update(students)
      .set({ ...student, updatedAt: new Date() })
      .where(eq(students.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteStudent(id: string): Promise<boolean> {
    const result = await db.delete(students).where(eq(students.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Student Scores
  async getScoresByStudent(studentId: string): Promise<StudentScore[]> {
    return await db.select().from(studentScores).where(eq(studentScores.studentId, studentId));
  }

  async createStudentScore(score: InsertStudentScore): Promise<StudentScore> {
    const [created] = await db
      .insert(studentScores)
      .values(score)
      .returning();
    return created;
  }

  async updateStudentScore(id: string, score: Partial<InsertStudentScore>): Promise<StudentScore | undefined> {
    const [updated] = await db
      .update(studentScores)
      .set({ ...score, updatedAt: new Date() })
      .where(eq(studentScores.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteStudentScore(id: string): Promise<boolean> {
    const result = await db.delete(studentScores).where(eq(studentScores.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  // Audit Logs
  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [created] = await db
      .insert(auditLogs)
      .values(log)
      .returning();
    return created;
  }

  async getAuditLogs(limit: number = 100): Promise<AuditLog[]> {
    return await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
