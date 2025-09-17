# Examination Management System

## Overview

This is a complete Examination Management System built with modern web technologies. The application provides comprehensive tools for managing courses, students, grading systems, and examination results with role-based access control for Teachers, Headmasters, and Developers. The system features a multi-step student score entry process, configurable grading systems, and detailed reporting capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript and Vite for fast development and building
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Authentication**: Context-based auth provider with protected routes

### Backend Architecture
- **Runtime**: Node.js with Express.js RESTful API
- **Authentication**: Passport.js with local strategy and session-based auth
- **Password Security**: Crypto module with scrypt hashing and salt generation
- **Session Management**: Express sessions with PostgreSQL session store
- **API Structure**: RESTful endpoints organized by resource (courses, students, grading systems)
- **Middleware**: CORS support, JSON parsing, and comprehensive request logging

### Database Design
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Schema**: Well-structured relational design with:
  - Users table with role-based access (teacher, headmaster, developer)
  - Courses linked to creators and institutions
  - Grading systems with JSON-based boundary configurations
  - Class score configurations with percentage weightings
  - Students with comprehensive academic information
  - Student scores with course-specific assessments
  - Audit logs for system activity tracking

### Key Features
- **Role-Based Access Control**: Three distinct user roles with appropriate permissions
- **Course Management**: Dynamic course creation with institutional organization
- **Grading Systems**: Predefined (University/Secondary) and custom grading configurations
- **Score Entry Workflow**: Four-step process for comprehensive student assessment
- **Class Score Configuration**: Flexible weighting between class and exam scores
- **Multi-Institution Support**: Data isolation by institution with cross-institutional admin access

### Security Implementation
- **Password Hashing**: Async scrypt with random salt generation
- **Session Security**: Secure session configuration with PostgreSQL persistence
- **Input Validation**: Zod schema validation on both client and server
- **Authentication Guards**: Protected routes with role-based access control
- **Audit Trail**: Comprehensive logging of user actions and system changes

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with WebSocket connections
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI Components
- **Radix UI**: Comprehensive accessible component primitives
- **Lucide React**: Icon library for consistent iconography
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens

### Development Tools
- **Drizzle Kit**: Database migration and schema management
- **TypeScript**: Type safety across the full stack
- **ESBuild**: Fast bundling for production builds
- **Replit Integration**: Development environment optimizations and error handling

### Authentication & Security
- **Passport.js**: Authentication middleware with local strategy
- **bcrypt**: Password hashing utilities (types only)
- **Node.js Crypto**: Built-in cryptographic functions for secure hashing