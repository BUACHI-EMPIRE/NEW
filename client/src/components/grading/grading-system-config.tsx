import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Settings, Save } from "lucide-react";

interface GradingSystemConfigProps {
  onSave: (systemData: any) => void;
  isLoading: boolean;
}

export function GradingSystemConfig({ onSave, isLoading }: GradingSystemConfigProps) {
  const [selectedType, setSelectedType] = useState("");
  const [customName, setCustomName] = useState("");
  const [customDescription, setCustomDescription] = useState("");

  const handleSave = () => {
    if (!selectedType) return;

    let systemData;
    if (selectedType === "university") {
      systemData = {
        name: "University System",
        type: "university",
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
    } else if (selectedType === "secondary") {
      systemData = {
        name: "Secondary School System",
        type: "secondary",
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
    } else {
      systemData = {
        name: customName,
        type: "custom",
        description: customDescription,
        boundaries: []
      };
    }

    onSave(systemData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Grading System Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label>Grading System Type</Label>
          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger>
              <SelectValue placeholder="Select a grading system" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="university">University System</SelectItem>
              <SelectItem value="secondary">Secondary School System</SelectItem>
              <SelectItem value="custom">Custom Grading System</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {selectedType === "custom" && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="customName">System Name</Label>
              <Input
                id="customName"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Enter system name"
              />
            </div>
            <div>
              <Label htmlFor="customDescription">Description</Label>
              <Textarea
                id="customDescription"
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                placeholder="Optional description"
                rows={3}
              />
            </div>
          </div>
        )}

        <Button 
          onClick={handleSave}
          disabled={isLoading || !selectedType || (selectedType === "custom" && !customName.trim())}
        >
          <Save className="w-4 h-4 mr-2" />
          {isLoading ? "Saving..." : "Save Grading System"}
        </Button>
      </CardContent>
    </Card>
  );
}
