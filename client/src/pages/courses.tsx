import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Plus, BookOpen } from "lucide-react";
import { insertCourseSchema, Course } from "@shared/schema";

export default function Courses() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [courseCount, setCourseCount] = useState("");
  const [courseNames, setCourseNames] = useState<string[]>([]);
  const [showCourseForm, setShowCourseForm] = useState(false);

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !!user,
  });

  const createCourseMutation = useMutation({
    mutationFn: async (courseData: { name: string; description?: string }) => {
      const res = await apiRequest("POST", "/api/courses", courseData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      toast({
        title: "Success",
        description: "Course created successfully!",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const generateCourseForm = () => {
    const count = parseInt(courseCount);
    if (!count || count < 1 || count > 20) {
      toast({
        title: "Error",
        description: "Please enter a valid number of courses (1-20)",
        variant: "destructive",
      });
      return;
    }
    
    setCourseNames(new Array(count).fill(""));
    setShowCourseForm(true);
  };

  const updateCourseName = (index: number, name: string) => {
    const newNames = [...courseNames];
    newNames[index] = name;
    setCourseNames(newNames);
  };

  const saveCourses = async () => {
    const validCourses = courseNames.filter(name => name.trim());
    
    if (validCourses.length === 0) {
      toast({
        title: "Error",
        description: "Please enter at least one course name",
        variant: "destructive",
      });
      return;
    }

    for (const courseName of validCourses) {
      await createCourseMutation.mutateAsync({ name: courseName.trim() });
    }

    // Reset form
    setCourseCount("");
    setCourseNames([]);
    setShowCourseForm(false);
  };

  const isTeacher = user?.role === "teacher";

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-courses-title">
              Course Setup
            </h1>
            <p className="text-muted-foreground">
              {isTeacher ? "Enter the number of courses and their names" : "View all courses in your institution"}
            </p>
          </div>

          {isTeacher && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Add New Courses</CardTitle>
                <CardDescription>Create multiple courses at once</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="courseCount" className="text-sm font-medium text-foreground mb-2">
                    Number of Courses
                  </Label>
                  <Input
                    id="courseCount"
                    type="number"
                    min="1"
                    max="20"
                    value={courseCount}
                    onChange={(e) => setCourseCount(e.target.value)}
                    className="w-full"
                    data-testid="input-course-count"
                  />
                </div>
                <Button 
                  onClick={generateCourseForm}
                  data-testid="button-generate-form"
                >
                  Generate Course Form
                </Button>

                {showCourseForm && (
                  <div className="mt-8">
                    <h3 className="text-lg font-semibold text-foreground mb-4">Enter Course Names</h3>
                    <div className="space-y-4">
                      {courseNames.map((name, index) => (
                        <div key={index}>
                          <Label className="text-sm font-medium text-foreground mb-2">
                            Course {index + 1} Name
                          </Label>
                          <Input
                            value={name}
                            onChange={(e) => updateCourseName(index, e.target.value)}
                            placeholder="Enter course name"
                            data-testid={`input-course-${index + 1}`}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="mt-6 flex space-x-4">
                      <Button 
                        onClick={saveCourses}
                        disabled={createCourseMutation.isPending}
                        data-testid="button-save-courses"
                      >
                        {createCourseMutation.isPending ? "Saving..." : "Save Courses"}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Existing Courses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Your Courses
              </CardTitle>
              <CardDescription>
                {courses.length} course{courses.length !== 1 ? 's' : ''} available
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">Loading courses...</p>
                </div>
              ) : courses.length === 0 ? (
                <div className="text-center py-8">
                  <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">No courses found</p>
                  {isTeacher && (
                    <p className="text-sm text-muted-foreground">
                      Start by adding your first course above
                    </p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {courses.map((course: Course) => (
                    <Card key={course.id} className="bg-muted">
                      <CardContent className="p-4">
                        <h4 className="font-medium text-foreground" data-testid={`text-course-${course.id}`}>
                          {course.name}
                        </h4>
                        {course.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {course.description}
                          </p>
                        )}
                        <div className="text-xs text-muted-foreground mt-2">
                          Created: {new Date(course.createdAt).toLocaleDateString()}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
