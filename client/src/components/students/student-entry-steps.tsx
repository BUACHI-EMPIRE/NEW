import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Course } from "@shared/schema";

interface StudentFormData {
  // Step 1: Batch Settings
  class: string;
  term: string;
  academicYear: string;
  
  // Step 2: Student Info
  name: string;
  teacherComment: string;
  headComment: string;
  
  // Step 3 & 4: Scores
  includeClassScores: boolean;
  classScores: Record<string, number>;
  examScores: Record<string, number>;
}

export function StudentEntrySteps() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<StudentFormData>({
    class: "",
    term: "",
    academicYear: "",
    name: "",
    teacherComment: "",
    headComment: "",
    includeClassScores: true,
    classScores: {},
    examScores: {},
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !!user,
  });

  const createStudentMutation = useMutation({
    mutationFn: async (studentData: any) => {
      const res = await apiRequest("POST", "/api/students", studentData);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Success",
        description: "Student added successfully!",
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

  const createScoreMutation = useMutation({
    mutationFn: async (scoreData: any) => {
      const res = await apiRequest("POST", "/api/student-scores", scoreData);
      return await res.json();
    },
  });

  const updateFormData = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateScore = (type: 'class' | 'exam', courseId: string, score: number) => {
    const scoresField = type === 'class' ? 'classScores' : 'examScores';
    setFormData(prev => ({
      ...prev,
      [scoresField]: {
        ...prev[scoresField],
        [courseId]: score
      }
    }));
  };

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const addStudent = async () => {
    try {
      // Create student
      const student = await createStudentMutation.mutateAsync({
        name: formData.name,
        class: formData.class,
        term: formData.term,
        academicYear: formData.academicYear,
        teacherComment: formData.teacherComment,
        headComment: formData.headComment,
      });

      // Create scores for each course
      for (const course of courses as Course[]) {
        const classScore = formData.classScores[course.id] || null;
        const examScore = formData.examScores[course.id] || null;
        
        if (classScore !== null || examScore !== null) {
          // Calculate final score based on configuration
          let finalScore = null;
          if (formData.includeClassScores && classScore !== null && examScore !== null) {
            // Would need to get class score config from API
            finalScore = (classScore * 0.4) + (examScore * 0.6); // Default 40/60 split
          } else if (examScore !== null) {
            finalScore = examScore;
          }

          await createScoreMutation.mutateAsync({
            studentId: student.id,
            courseId: course.id,
            classAssessmentScore: classScore,
            examScore: examScore,
            finalScore: finalScore,
          });
        }
      }

      clearForm();
      setCurrentStep(2); // Go back to student info for next student
    } catch (error) {
      console.error("Error adding student:", error);
    }
  };

  const clearForm = () => {
    setFormData({
      class: formData.class, // Keep batch settings
      term: formData.term,
      academicYear: formData.academicYear,
      name: "",
      teacherComment: "",
      headComment: "",
      includeClassScores: true,
      classScores: {},
      examScores: {},
    });
  };

  const getStepIndicator = (step: number) => {
    const isActive = step === currentStep;
    const isCompleted = step < currentStep;
    
    return (
      <div className="flex items-center space-x-2">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
          isActive ? "bg-primary text-primary-foreground" : 
          isCompleted ? "bg-green-600 text-white" : "bg-muted text-muted-foreground"
        }`}>
          {step}
        </div>
        <span className={isActive ? "text-foreground font-medium" : "text-muted-foreground"}>
          {step === 1 && "Batch Settings"}
          {step === 2 && "Student Info"}
          {step === 3 && "Class Assessments"}
          {step === 4 && "Exam Scores"}
        </span>
      </div>
    );
  };

  return (
    <div>
      {/* Step Progress Indicator */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              {[1, 2, 3, 4].map((step, index) => (
                <div key={step} className="flex items-center">
                  {getStepIndicator(step)}
                  {index < 3 && <div className="w-8 h-0.5 bg-border ml-4"></div>}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Step 1: Batch Settings */}
      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Batch Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground mb-6">
              Set the class, term, and academic year that will apply to all students you add in this session.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="studentClass">Class</Label>
                <Input
                  id="studentClass"
                  value={formData.class}
                  onChange={(e) => updateFormData("class", e.target.value)}
                  placeholder="e.g., Grade 10A"
                  data-testid="input-class"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This class will be applied to all students
                </p>
              </div>
              <div>
                <Label htmlFor="term">Term</Label>
                <Select value={formData.term} onValueChange={(value) => updateFormData("term", value)}>
                  <SelectTrigger data-testid="select-term">
                    <SelectValue placeholder="Select term" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">First Term</SelectItem>
                    <SelectItem value="2">Second Term</SelectItem>
                    <SelectItem value="3">Third Term</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  This term will be applied to all students
                </p>
              </div>
              <div>
                <Label htmlFor="academicYear">Academic Year</Label>
                <Input
                  id="academicYear"
                  value={formData.academicYear}
                  onChange={(e) => updateFormData("academicYear", e.target.value)}
                  placeholder="e.g., 2023-2024"
                  data-testid="input-academic-year"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  This academic year will be applied to all students
                </p>
              </div>
            </div>
            
            <div className="mt-8">
              <Button onClick={nextStep} data-testid="button-next-step-1">
                Next: Student Information
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Student Information */}
      {currentStep === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Student Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <Label htmlFor="studentName">Student Name</Label>
              <Input
                id="studentName"
                value={formData.name}
                onChange={(e) => updateFormData("name", e.target.value)}
                data-testid="input-student-name"
              />
            </div>
            <div>
              <Label htmlFor="teacherComment">Teacher's Comment (optional)</Label>
              <Textarea
                id="teacherComment"
                value={formData.teacherComment}
                onChange={(e) => updateFormData("teacherComment", e.target.value)}
                rows={3}
                data-testid="textarea-teacher-comment"
              />
            </div>
            <div>
              <Label htmlFor="headComment">Head's Comment (optional)</Label>
              <Textarea
                id="headComment"
                value={formData.headComment}
                onChange={(e) => updateFormData("headComment", e.target.value)}
                rows={3}
                data-testid="textarea-head-comment"
              />
            </div>
            
            <div className="mt-8 flex space-x-4">
              <Button variant="outline" onClick={prevStep} data-testid="button-back-step-2">
                Back: Batch Settings
              </Button>
              <Button onClick={nextStep} data-testid="button-next-step-2">
                Next: Class Assessments
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Class Assessment Scores */}
      {currentStep === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Class Assessment Scores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground mb-6">
              Enter class assessment scores for each course. The system will calculate the weighted class score based on your configuration.
            </p>
            
            <div className="mb-6">
              <div className="flex items-center space-x-3">
                <Checkbox
                  id="includeClassScores"
                  checked={formData.includeClassScores}
                  onCheckedChange={(checked) => updateFormData("includeClassScores", checked)}
                  data-testid="checkbox-include-class-scores"
                />
                <Label htmlFor="includeClassScores">Include Class Assessment Scores</Label>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Uncheck this if you only want to use exam scores (100% weight)
              </p>
            </div>

            {courses.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No courses found. Please add courses first.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.map((course: Course) => (
                  <div key={course.id}>
                    <Label className="text-sm font-medium text-foreground mb-2">
                      {course.name}
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Class assessment score"
                      value={formData.classScores[course.id] || ""}
                      onChange={(e) => updateScore("class", course.id, parseFloat(e.target.value) || 0)}
                      disabled={!formData.includeClassScores}
                      data-testid={`input-class-score-${course.id}`}
                    />
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-8 flex space-x-4">
              <Button variant="outline" onClick={prevStep} data-testid="button-back-step-3">
                Back: Student Information
              </Button>
              <Button onClick={nextStep} data-testid="button-next-step-3">
                Next: Exam Scores
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 4: Exam Scores */}
      {currentStep === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 4: Exam Scores</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-muted-foreground mb-6">
              Enter exam scores for each course. The system will calculate the weighted exam score based on your configuration.
            </p>
            
            {courses.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No courses found. Please add courses first.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.map((course: Course) => (
                  <div key={course.id}>
                    <Label className="text-sm font-medium text-foreground mb-2">
                      {course.name}
                    </Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Exam score"
                      value={formData.examScores[course.id] || ""}
                      onChange={(e) => updateScore("exam", course.id, parseFloat(e.target.value) || 0)}
                      data-testid={`input-exam-score-${course.id}`}
                    />
                  </div>
                ))}
              </div>
            )}
            
            <div className="mt-8 flex space-x-4">
              <Button variant="outline" onClick={prevStep} data-testid="button-back-step-4">
                Back: Class Assessments
              </Button>
              <Button 
                onClick={addStudent}
                disabled={createStudentMutation.isPending || !formData.name.trim()}
                data-testid="button-add-student"
              >
                {createStudentMutation.isPending ? "Adding Student..." : "Add Student"}
              </Button>
              <Button variant="outline" onClick={clearForm} data-testid="button-clear-form">
                Clear Form
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
