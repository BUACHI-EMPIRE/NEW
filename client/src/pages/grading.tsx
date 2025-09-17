import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Sidebar } from "@/components/layout/sidebar";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Settings, Save, Trash2 } from "lucide-react";
import { ClassScoreConfig, GradingSystem } from "@shared/schema";

const UNIVERSITY_SYSTEM = {
  name: "University System",
  description: "Standard university grading with letter grades",
  boundaries: [
    { grade: "A+", min: 97, max: 100 },
    { grade: "A", min: 93, max: 96 },
    { grade: "B+", min: 87, max: 92 },
    { grade: "B", min: 83, max: 86 },
    { grade: "C+", min: 77, max: 82 },
    { grade: "C", min: 73, max: 76 },
    { grade: "D+", min: 67, max: 72 },
    { grade: "D", min: 60, max: 66 },
    { grade: "F", min: 0, max: 59 }
  ]
};

const SECONDARY_SYSTEM = {
  name: "Secondary School System",
  description: "Traditional secondary school grading",
  boundaries: [
    { grade: "A1", min: 75, max: 100 },
    { grade: "B2", min: 70, max: 74 },
    { grade: "B3", min: 65, max: 69 },
    { grade: "C4", min: 60, max: 64 },
    { grade: "C5", min: 55, max: 59 },
    { grade: "C6", min: 50, max: 54 },
    { grade: "D7", min: 45, max: 49 },
    { grade: "E8", min: 40, max: 44 },
    { grade: "F9", min: 0, max: 39 }
  ]
};

export default function Grading() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [classEnabled, setClassEnabled] = useState(false);
  const [classPercentage, setClassPercentage] = useState(40);
  const [selectedSystemType, setSelectedSystemType] = useState("");
  const [customSystemName, setCustomSystemName] = useState("");
  const [customDescription, setCustomDescription] = useState("");

  const { data: classConfig } = useQuery<ClassScoreConfig>({
    queryKey: ["/api/class-score-config"],
    enabled: !!user && user.role === "teacher",
  });

  const { data: gradingSystems = [] } = useQuery<GradingSystem[]>({
    queryKey: ["/api/grading-systems"],
    enabled: !!user,
  });

  const saveClassConfigMutation = useMutation({
    mutationFn: async (config: { enabled: boolean; classScorePercentage: number; examScorePercentage: number }) => {
      const res = await apiRequest("POST", "/api/class-score-config", config);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/class-score-config"] });
      toast({
        title: "Success",
        description: "Class score configuration saved!",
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

  const saveGradingSystemMutation = useMutation({
    mutationFn: async (system: any) => {
      const res = await apiRequest("POST", "/api/grading-systems", system);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grading-systems"] });
      toast({
        title: "Success",
        description: "Grading system saved successfully!",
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

  const handleClassPercentageChange = (value: string) => {
    const percentage = parseInt(value) || 0;
    setClassPercentage(Math.min(100, Math.max(0, percentage)));
  };

  const saveClassConfig = () => {
    saveClassConfigMutation.mutate({
      enabled: classEnabled,
      classScorePercentage: classPercentage,
      examScorePercentage: 100 - classPercentage,
    });
  };

  const saveGradingSystem = () => {
    if (!selectedSystemType) {
      toast({
        title: "Error",
        description: "Please select a grading system type",
        variant: "destructive",
      });
      return;
    }

    let systemData;
    if (selectedSystemType === "university") {
      systemData = {
        name: UNIVERSITY_SYSTEM.name,
        type: "university",
        description: UNIVERSITY_SYSTEM.description,
        boundaries: UNIVERSITY_SYSTEM.boundaries,
      };
    } else if (selectedSystemType === "secondary") {
      systemData = {
        name: SECONDARY_SYSTEM.name,
        type: "secondary",
        description: SECONDARY_SYSTEM.description,
        boundaries: SECONDARY_SYSTEM.boundaries,
      };
    } else {
      if (!customSystemName.trim()) {
        toast({
          title: "Error",
          description: "Please enter a name for your custom grading system",
          variant: "destructive",
        });
        return;
      }
      systemData = {
        name: customSystemName,
        type: "custom",
        description: customDescription,
        boundaries: [], // Would need custom boundary form
      };
    }

    saveGradingSystemMutation.mutate(systemData);
  };

  const getCurrentSystemDisplay = () => {
    if (selectedSystemType === "university") {
      return (
        <div>
          <h4 className="font-medium text-foreground mb-2">University System:</h4>
          <p className="text-sm text-muted-foreground">
            A+ (97-100), A (93-96), B+ (87-92), B (83-86), C+ (77-82), C (73-76), D+ (67-72), D (60-66), F (0-59)
          </p>
        </div>
      );
    } else if (selectedSystemType === "secondary") {
      return (
        <div>
          <h4 className="font-medium text-foreground mb-2">Secondary School System:</h4>
          <p className="text-sm text-muted-foreground">
            A1 (75-100), B2 (70-74), B3 (65-69), C4 (60-64), C5 (55-59), C6 (50-54), D7 (45-49), E8 (40-44), F9 (0-39)
          </p>
        </div>
      );
    } else if (selectedSystemType === "custom") {
      return (
        <div>
          <h4 className="font-medium text-foreground mb-2">Custom Grading System:</h4>
          <p className="text-sm text-muted-foreground">Configure your custom grading system below</p>
        </div>
      );
    } else {
      return <p className="text-muted-foreground">Select a grading system type to view</p>;
    }
  };

  const isTeacher = user?.role === "teacher";

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-grading-title">
              Grading System Configuration
            </h1>
            <p className="text-muted-foreground">
              {isTeacher ? "Choose and customize your grading system" : "View grading systems for your institution"}
            </p>
          </div>

          {/* Class Score Configuration */}
          {isTeacher && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Class Score Configuration
                </CardTitle>
                <CardDescription>
                  Configure how class assessments contribute to final grades
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="enableClassScores"
                    checked={classEnabled}
                    onCheckedChange={(checked) => setClassEnabled(checked === true)}
                    data-testid="checkbox-enable-class-scores"
                  />
                  <Label htmlFor="enableClassScores" className="text-foreground font-medium">
                    Enable Class Scores
                  </Label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Check this to include class scores in the final grade calculation
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="classPercentage" className="text-sm font-medium text-foreground mb-2">
                      Class Score Percentage
                    </Label>
                    <Input
                      id="classPercentage"
                      type="number"
                      min="0"
                      max="100"
                      value={classPercentage}
                      onChange={(e) => handleClassPercentageChange(e.target.value)}
                      disabled={!classEnabled}
                      data-testid="input-class-percentage"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Percentage of final grade allocated to class scores (0-100%)
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-foreground mb-2">
                      Exam Score Percentage
                    </Label>
                    <Input
                      type="number"
                      value={100 - classPercentage}
                      disabled
                      className="bg-muted text-muted-foreground"
                      data-testid="input-exam-percentage"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Automatically calculated based on class score percentage
                    </p>
                  </div>
                </div>
                
                <Button 
                  onClick={saveClassConfig}
                  disabled={saveClassConfigMutation.isPending}
                  data-testid="button-save-class-config"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveClassConfigMutation.isPending ? "Saving..." : "Save Configuration"}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Grading System Selection */}
          {isTeacher && (
            <Card className="mb-8">
              <CardHeader>
                <CardTitle>Grading System</CardTitle>
                <CardDescription>Choose or create a grading system for your courses</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label className="text-sm font-medium text-foreground mb-2">
                    Grading System Type
                  </Label>
                  <Select value={selectedSystemType} onValueChange={setSelectedSystemType}>
                    <SelectTrigger data-testid="select-grading-system">
                      <SelectValue placeholder="Select a grading system" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="university">University System (A+, A, B+, B, C+, C, D+, D, F)</SelectItem>
                      <SelectItem value="secondary">Secondary School System (A1, B2, B3, C4, C5, C6, D7, E8, F9)</SelectItem>
                      <SelectItem value="custom">Custom Grading System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Current Grading System Display */}
                <div className="p-4 bg-muted rounded-lg" data-testid="div-current-system">
                  <h4 className="font-medium text-foreground mb-2">Current Grading System:</h4>
                  {getCurrentSystemDisplay()}
                </div>

                {/* Custom Grading System Form */}
                {selectedSystemType === "custom" && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="customGradeName" className="text-sm font-medium text-foreground mb-2">
                        Grading System Name
                      </Label>
                      <Input
                        id="customGradeName"
                        value={customSystemName}
                        onChange={(e) => setCustomSystemName(e.target.value)}
                        placeholder="e.g., My School Grading System"
                        data-testid="input-custom-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="customDescription" className="text-sm font-medium text-foreground mb-2">
                        Description (Optional)
                      </Label>
                      <Textarea
                        id="customDescription"
                        value={customDescription}
                        onChange={(e) => setCustomDescription(e.target.value)}
                        rows={3}
                        placeholder="Optional description to help others understand your system"
                        data-testid="textarea-custom-description"
                      />
                    </div>
                  </div>
                )}

                <Button 
                  onClick={saveGradingSystem}
                  disabled={saveGradingSystemMutation.isPending}
                  data-testid="button-save-grading-system"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveGradingSystemMutation.isPending ? "Saving..." : "Save Grading System"}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Saved Grading Systems */}
          <Card>
            <CardHeader>
              <CardTitle>Saved Grading Systems</CardTitle>
              <CardDescription>
                Your previously saved grading systems that you can load and use
              </CardDescription>
            </CardHeader>
            <CardContent>
              {gradingSystems.length === 0 ? (
                <div className="text-center py-8">
                  <Settings className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">No grading systems found</p>
                  {isTeacher && (
                    <p className="text-sm text-muted-foreground">
                      Create your first grading system above
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {gradingSystems.map((system: GradingSystem) => (
                    <div 
                      key={system.id} 
                      className="flex items-center justify-between p-4 bg-muted rounded-lg"
                      data-testid={`div-system-${system.id}`}
                    >
                      <div>
                        <h4 className="font-medium text-foreground">{system.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {system.description || `${system.type} grading system`}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Created: {new Date(system.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {isTeacher && (
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            data-testid={`button-load-${system.id}`}
                          >
                            Load
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            data-testid={`button-delete-${system.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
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
