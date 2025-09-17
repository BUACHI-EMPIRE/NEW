import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertCourseSchema, insertGradingSystemSchema, insertClassScoreConfigSchema, insertStudentSchema, insertStudentScoreSchema } from "@shared/schema";
import { z } from "zod";

export function registerRoutes(app: Express): Server {
  setupAuth(app);

  // Courses
  app.get("/api/courses", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const user = req.user!;
      let courses;
      
      if (user.role === "teacher") {
        courses = await storage.getCoursesByTeacher(user.id);
      } else if (user.role === "headmaster") {
        courses = await storage.getCoursesByInstitution(user.institution);
      } else {
        // Developer - get all courses (simplified for demo)
        courses = await storage.getCoursesByInstitution(user.institution);
      }
      
      res.json(courses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch courses" });
    }
  });

  app.post("/api/courses", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user!.role !== "teacher") return res.sendStatus(403);
    
    try {
      const courseData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse({
        ...courseData,
        createdBy: req.user!.id,
        institution: req.user!.institution
      });
      
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "CREATE",
        resource: "course",
        resourceId: course.id,
        metadata: { courseName: course.name }
      });
      
      res.status(201).json(course);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create course" });
      }
    }
  });

  // Grading Systems
  app.get("/api/grading-systems", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const user = req.user!;
      let systems;
      
      if (user.role === "teacher") {
        systems = await storage.getGradingSystemsByTeacher(user.id);
      } else {
        systems = await storage.getGradingSystemsByInstitution(user.institution);
      }
      
      res.json(systems);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch grading systems" });
    }
  });

  app.post("/api/grading-systems", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user!.role !== "teacher") return res.sendStatus(403);
    
    try {
      const systemData = insertGradingSystemSchema.parse(req.body);
      const system = await storage.createGradingSystem({
        ...systemData,
        createdBy: req.user!.id,
        institution: req.user!.institution
      });
      
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "CREATE",
        resource: "grading_system",
        resourceId: system.id,
        metadata: { systemName: system.name, systemType: system.type }
      });
      
      res.status(201).json(system);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create grading system" });
      }
    }
  });

  // Class Score Configuration
  app.get("/api/class-score-config", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user!.role !== "teacher") return res.sendStatus(403);
    
    try {
      const config = await storage.getClassScoreConfig(req.user!.id);
      res.json(config);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch class score config" });
    }
  });

  app.post("/api/class-score-config", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user!.role !== "teacher") return res.sendStatus(403);
    
    try {
      const configData = insertClassScoreConfigSchema.parse(req.body);
      const config = await storage.createOrUpdateClassScoreConfig({
        ...configData,
        teacherId: req.user!.id
      });
      
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "UPDATE",
        resource: "class_score_config",
        resourceId: config.id,
        metadata: { 
          enabled: config.enabled,
          classPercentage: config.classScorePercentage 
        }
      });
      
      res.json(config);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save class score config" });
      }
    }
  });

  // Students
  app.get("/api/students", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const user = req.user!;
      let students;
      
      if (user.role === "teacher") {
        students = await storage.getStudentsByTeacher(user.id);
      } else if (user.role === "headmaster") {
        students = await storage.getStudentsByInstitution(user.institution);
      } else {
        students = await storage.getStudentsByInstitution(user.institution);
      }
      
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  app.post("/api/students", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user!.role !== "teacher") return res.sendStatus(403);
    
    try {
      const studentData = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent({
        ...studentData,
        teacherId: req.user!.id,
        institution: req.user!.institution
      });
      
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "CREATE",
        resource: "student",
        resourceId: student.id,
        metadata: { studentName: student.name, class: student.class }
      });
      
      res.status(201).json(student);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create student" });
      }
    }
  });

  // Student Scores
  app.get("/api/students/:studentId/scores", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const scores = await storage.getScoresByStudent(req.params.studentId);
      res.json(scores);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch student scores" });
    }
  });

  app.post("/api/student-scores", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user!.role !== "teacher") return res.sendStatus(403);
    
    try {
      const scoreData = insertStudentScoreSchema.parse(req.body);
      const score = await storage.createStudentScore(scoreData);
      
      await storage.createAuditLog({
        userId: req.user!.id,
        action: "CREATE",
        resource: "student_score",
        resourceId: score.id,
        metadata: { 
          studentId: score.studentId,
          courseId: score.courseId,
          finalScore: score.finalScore 
        }
      });
      
      res.status(201).json(score);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create student score" });
      }
    }
  });

  // Audit Logs (Developer only)
  app.get("/api/audit-logs", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    if (req.user!.role !== "developer") return res.sendStatus(403);
    
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getAuditLogs(limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
