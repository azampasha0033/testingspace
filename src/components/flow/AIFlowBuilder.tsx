import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface AIFlowBuilderProps {
  onGenerateFlow: (instructions: string) => Promise<void>;
}

export const AIFlowBuilder: React.FC<AIFlowBuilderProps> = ({ onGenerateFlow }) => {
  const [instructions, setInstructions] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    toast({
      title: "Coming Soon",
      description: "AI Flow Builder is an upcoming feature.",
    });
  };

  const examplePrompts = [
    "Create a flow for collecting name, email, and phone number with validation. Name min 2 max 50. Email must be valid. Phone must be +92.",
    "Build an order collection flow with product catalog, customer details (name, phone, address), and order confirmation.",
    "Create a support flow that asks for customer name, issue description, and connects to an agent if urgent.",
  ];

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          AI Flow Builder
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Describe the flow you want to create..."
            className="min-h-[120px] resize-none"
            disabled={isGenerating}
          />
          <p className="text-xs text-muted-foreground mt-2">
            Be specific about: nodes needed, validation rules, messages, and flow logic
          </p>
        </div>

        <Button 
          onClick={handleGenerate} 
          disabled={true}
          className="w-full"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Generate Flow (Coming Soon)
        </Button>

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Example Prompts:</p>
          {examplePrompts.map((prompt, index) => (
            <button
              key={index}
              onClick={() => setInstructions(prompt)}
              disabled={isGenerating}
              className="w-full text-left text-xs p-2 rounded border bg-background hover:bg-muted/50 transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
