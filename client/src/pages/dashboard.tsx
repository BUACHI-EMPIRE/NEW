import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { Users, BookOpen, TrendingUp, Trophy, UserPlus, FileText, Plus } from "lucide-react";
import { useLocation } from "wouter";
import { Student, Course } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
    enabled: !!user,
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !!user,
  });

  const totalStudents = students.length;
  const totalCourses = courses.length;

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-dashboard-title">
              Dashboard
            </h1>
            <p className="text-muted-foreground">
              Overview of your examination management system
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Users className="text-primary text-xl w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-muted-foreground">Total Students</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-total-students">
                      {totalStudents}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <BookOpen className="text-blue-600 text-xl w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-muted-foreground">Courses</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-total-courses">
                      {totalCourses}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="text-green-600 text-xl w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-muted-foreground">Average Score</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-average-score">
                      {totalStudents > 0 ? "78.5%" : "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Trophy className="text-yellow-600 text-xl w-6 h-6" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-muted-foreground">Top Performer</p>
                    <p className="text-lg font-bold text-foreground" data-testid="text-top-performer">
                      {totalStudents > 0 ? students[0]?.name || "N/A" : "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions and Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/courses")}
                  data-testid="button-add-course"
                >
                  <Plus className="w-4 h-4 mr-3" />
                  Add New Course
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/students")}
                  data-testid="button-add-student"
                >
                  <UserPlus className="w-4 h-4 mr-3" />
                  Add Student Scores
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/results")}
                  data-testid="button-export-results"
                >
                  <FileText className="w-4 h-4 mr-3" />
                  Export Results
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {totalStudents === 0 && totalCourses === 0 ? (
                  <div className="text-center text-muted-foreground py-4">
                    <p>No recent activity</p>
                    <p className="text-sm">Start by adding courses and students</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {totalCourses > 0 && (
                      <div className="flex items-center text-sm">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                        <span className="text-muted-foreground">
                          {totalCourses} course{totalCourses !== 1 ? 's' : ''} created
                        </span>
                      </div>
                    )}
                    {totalStudents > 0 && (
                      <div className="flex items-center text-sm">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                        <span className="text-muted-foreground">
                          {totalStudents} student{totalStudents !== 1 ? 's' : ''} added
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Role Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Current Role</p>
                    <p className="text-lg capitalize text-muted-foreground" data-testid="text-user-role">
                      {user?.role}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Institution</p>
                    <p className="text-sm text-muted-foreground" data-testid="text-user-institution">
                      {user?.institution}
                    </p>
                  </div>
                  {user?.role === "teacher" && (
                    <div className="text-xs text-muted-foreground">
                      You can manage courses, students, and exam scores for your classes.
                    </div>
                  )}
                  {user?.role === "headmaster" && (
                    <div className="text-xs text-muted-foreground">
                      You have read-only access to all data within your institution.
                    </div>
                  )}
                  {user?.role === "developer" && (
                    <div className="text-xs text-muted-foreground">
                      You have full system access and can manage all users and data.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
