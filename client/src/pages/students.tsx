import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sidebar } from "@/components/layout/sidebar";
import { StudentEntrySteps } from "@/components/students/student-entry-steps";
import { UserPlus } from "lucide-react";

export default function Students() {
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-students-title">
              Student Score Entry
            </h1>
            <p className="text-muted-foreground">
              {isTeacher ? "Enter student information and scores in four steps" : "View student information for your institution"}
            </p>
          </div>

          {isTeacher ? (
            <StudentEntrySteps />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Student Management
                </CardTitle>
                <CardDescription>
                  {user?.role === "headmaster" 
                    ? "View student data from teachers in your institution"
                    : "Manage all student data across the system"
                  }
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <UserPlus className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Student viewing interface for {user?.role}s coming soon
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
