import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/components/layout/sidebar";
import { ResultsTable } from "@/components/results/results-table";
import { StatisticsCards } from "@/components/results/statistics-cards";
import { useQuery } from "@tanstack/react-query";
import { Upload, Download, Settings, FileText, Printer, Trash2 } from "lucide-react";
import { Student, Course } from "@shared/schema";

export default function Results() {
  const { user } = useAuth();

  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
    enabled: !!user,
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !!user,
  });

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-results-title">
              Student Results
            </h1>
            <p className="text-muted-foreground">
              View all student scores and statistics
            </p>
          </div>

          {/* Action Buttons */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Actions</CardTitle>
              <CardDescription>Manage your student data and reports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button variant="outline" data-testid="button-import-csv">
                  <Upload className="w-4 h-4 mr-2" />
                  Import CSV
                </Button>
                <Button variant="outline" data-testid="button-export-data">
                  <Download className="w-4 h-4 mr-2" />
                  Export Data
                </Button>
                <Button variant="outline" data-testid="button-settings">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
                <Button variant="outline" data-testid="button-report-setup">
                  <FileText className="w-4 h-4 mr-2" />
                  Report Setup
                </Button>
                <Button variant="outline" data-testid="button-print-reports">
                  <Printer className="w-4 h-4 mr-2" />
                  Print Report Cards
                </Button>
                {user?.role === "teacher" && (
                  <Button variant="destructive" data-testid="button-clear-data">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All Data
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Statistics */}
          <StatisticsCards students={students} courses={courses} />

          {/* Results Table */}
          <ResultsTable students={students} />
        </div>
      </div>
    </div>
  );
}
