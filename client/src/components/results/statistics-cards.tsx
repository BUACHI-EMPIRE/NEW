import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Users, BookOpen, TrendingUp, Trophy } from "lucide-react";

interface StatisticsCardsProps {
  students: any[];
  courses: any[];
}

export function StatisticsCards({ students, courses }: StatisticsCardsProps) {
  const totalStudents = students.length;
  const totalCourses = courses.length;
  const topPerformer = students.length > 0 ? students[0]?.name : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <Card>
        <CardHeader>
          <CardTitle>Class Statistics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-foreground font-medium">Total Students</span>
            <span className="text-2xl font-bold text-primary" data-testid="text-stats-students">
              {totalStudents}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-foreground font-medium">Total Courses</span>
            <span className="text-2xl font-bold text-primary" data-testid="text-stats-courses">
              {totalCourses}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-foreground font-medium">Top Performer</span>
            <div className="text-right">
              <div className="text-lg font-bold text-foreground" data-testid="text-stats-top-performer">
                {topPerformer || "N/A"}
              </div>
              {topPerformer && (
                <div className="text-sm text-muted-foreground">Student</div>
              )}
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-foreground font-medium">Class Average</span>
            <span className="text-2xl font-bold text-green-600" data-testid="text-stats-average">
              {totalStudents > 0 ? "N/A" : "N/A"}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Grade Distribution</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {totalStudents === 0 ? (
            <div className="text-center py-8">
              <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No grade distribution data available</p>
              <p className="text-sm text-muted-foreground">Add student scores to see grade distribution</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-foreground">Grade A (90-100)</span>
                <div className="flex items-center space-x-2">
                  <Progress value={0} className="w-24" />
                  <span className="text-sm text-muted-foreground w-12 text-right">0 (0%)</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-foreground">Grade B (80-89)</span>
                <div className="flex items-center space-x-2">
                  <Progress value={0} className="w-24" />
                  <span className="text-sm text-muted-foreground w-12 text-right">0 (0%)</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-foreground">Grade C (70-79)</span>
                <div className="flex items-center space-x-2">
                  <Progress value={0} className="w-24" />
                  <span className="text-sm text-muted-foreground w-12 text-right">0 (0%)</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-foreground">Grade D (60-69)</span>
                <div className="flex items-center space-x-2">
                  <Progress value={0} className="w-24" />
                  <span className="text-sm text-muted-foreground w-12 text-right">0 (0%)</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-foreground">Grade F (0-59)</span>
                <div className="flex items-center space-x-2">
                  <Progress value={0} className="w-24" />
                  <span className="text-sm text-muted-foreground w-12 text-right">0 (0%)</span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
