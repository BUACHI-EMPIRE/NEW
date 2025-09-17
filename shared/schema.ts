import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, decimal, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role", { enum: ["teacher", "headmaster", "developer"] }).notNull(),
  institution: text("institution").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  institution: text("institution").notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const gradingSystems = pgTable("grading_systems", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type", { enum: ["university", "secondary", "custom"] }).notNull(),
  description: text("description"),
  boundaries: jsonb("boundaries").notNull(), // JSON array of grade boundaries
  createdBy: varchar("created_by").notNull().references(() => users.id),
  institution: text("institution").notNull(),
  isActive: boolean("is_active").default(false).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const classScoreConfigs = pgTable("class_score_configs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  teacherId: varchar("teacher_id").notNull().references(() => users.id),
  enabled: boolean("enabled").default(false).notNull(),
  classScorePercentage: integer("class_score_percentage").default(40).notNull(),
  examScorePercentage: integer("exam_score_percentage").default(60).notNull(),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  class: text("class").notNull(),
  term: text("term").notNull(),
  academicYear: text("academic_year").notNull(),
  teacherId: varchar("teacher_id").notNull().references(() => users.id),
  institution: text("institution").notNull(),
  teacherComment: text("teacher_comment"),
  headComment: text("head_comment"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const studentScores = pgTable("student_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => students.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  classAssessmentScore: decimal("class_assessment_score", { precision: 5, scale: 2 }),
  examScore: decimal("exam_score", { precision: 5, scale: 2 }),
  finalScore: decimal("final_score", { precision: 5, scale: 2 }),
  grade: text("grade"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
  updatedAt: timestamp("updated_at").default(sql`now()`).notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  action: text("action").notNull(),
  resource: text("resource").notNull(),
  resourceId: text("resource_id"),
  metadata: jsonb("metadata"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").default(sql`now()`).notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  courses: many(courses),
  gradingSystems: many(gradingSystems),
  students: many(students),
  classScoreConfigs: many(classScoreConfigs),
  auditLogs: many(auditLogs),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  createdBy: one(users, {
    fields: [courses.createdBy],
    references: [users.id],
  }),
  studentScores: many(studentScores),
}));

export const gradingSystemsRelations = relations(gradingSystems, ({ one }) => ({
  createdBy: one(users, {
    fields: [gradingSystems.createdBy],
    references: [users.id],
  }),
}));

export const classScoreConfigsRelations = relations(classScoreConfigs, ({ one }) => ({
  teacher: one(users, {
    fields: [classScoreConfigs.teacherId],
    references: [users.id],
  }),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  teacher: one(users, {
    fields: [students.teacherId],
    references: [users.id],
  }),
  scores: many(studentScores),
}));

export const studentScoresRelations = relations(studentScores, ({ one }) => ({
  student: one(students, {
    fields: [studentScores.studentId],
    references: [students.id],
  }),
  course: one(courses, {
    fields: [studentScores.courseId],
    references: [courses.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  user: one(users, {
    fields: [auditLogs.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGradingSystemSchema = createInsertSchema(gradingSystems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertClassScoreConfigSchema = createInsertSchema(classScoreConfigs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStudentScoreSchema = createInsertSchema(studentScores).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Course = typeof courses.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type GradingSystem = typeof gradingSystems.$inferSelect;
export type InsertGradingSystem = z.infer<typeof insertGradingSystemSchema>;
export type ClassScoreConfig = typeof classScoreConfigs.$inferSelect;
export type InsertClassScoreConfig = z.infer<typeof insertClassScoreConfigSchema>;
export type Student = typeof students.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type StudentScore = typeof studentScores.$inferSelect;
export type InsertStudentScore = z.infer<typeof insertStudentScoreSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
