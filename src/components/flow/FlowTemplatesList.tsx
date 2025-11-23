
import React, { useState } from 'react';
import { Plus, Sparkles, Settings, Play, Trash2, Power, AlertCircle, Wand2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AIFlowBuilder } from '@/components/flow/AIFlowBuilder';

interface FlowTemplate {
  _id?: string;
  name: string;
  nodes: any[];
  edges: any[];
  status?: 'active' | 'draft';
  isActive?: boolean; // Kept for backward compatibility
}

interface FlowTemplatesListProps {
  flows: FlowTemplate[];
  onCreateNew: () => void;
  onCreateSample: () => void;
  onCreateOrderFlow: () => void;
  onSelectFlow: (flow: FlowTemplate) => void;
  onDeleteFlow: (flowId: string) => void;
  onToggleActive: (flowId: string, isActive: boolean) => void;
  onGenerateAIFlow?: (instructions: string) => Promise<void>;
  loading: boolean;
  isToggling?: boolean;
  error?: string | null;
}

export const FlowTemplatesList: React.FC<FlowTemplatesListProps> = ({
  flows,
  onCreateNew,
  onCreateSample,
  onCreateOrderFlow,
  onSelectFlow,
  onDeleteFlow,
  onToggleActive,
  onGenerateAIFlow,
  loading,
  isToggling = false,
  error
}) => {
  const [showAIModal, setShowAIModal] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAgent = user?.role === 'agent';
  const permissions = user?.permissions || {};
  

  const handleDeleteClick = (e: React.MouseEvent, flowId: string) => {
    e.stopPropagation();
    if (flowId) {
      onDeleteFlow(flowId);
    }
  };

  const handleToggleClick = (e: React.MouseEvent, flowId: string, currentStatus: boolean) => {
    e.stopPropagation();
    if (flowId) {
      onToggleActive(flowId, !currentStatus);
    }
  };

  return (
    <div className="min-h-screen bg-dashboard-bg p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Automation Flows</h1>
          <p className="text-muted-foreground">Create and manage your customer service automation flows</p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Error loading flows: {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Action Buttons */}
        {(!isAgent || permissions.createflow) && (
          <div className="space-y-4 mb-8">
            <div className="flex flex-wrap gap-4">
              <Button onClick={onCreateNew} className="gradient-primary" disabled={loading}>
                <Plus className="w-4 h-4 mr-2" />
                Create New Flow
              </Button>
              <Button onClick={onCreateSample} variant="outline" disabled={loading}>
                <Sparkles className="w-4 h-4 mr-2" />
                Start with Sample Flow
              </Button>
              <Button onClick={onCreateOrderFlow} variant="outline" disabled={loading}>
                <Sparkles className="w-4 h-4 mr-2" />
                Start with Order Flow
              </Button>
              <Button 
                onClick={() => setShowAIModal(true)} 
                variant="outline" 
                disabled={loading}
                className="relative"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Open AI Flow Builder
                <Badge variant="secondary" className="ml-2 text-xs">Coming Soon</Badge>
              </Button>
            </div>
          </div>
        )}

        {/* AI Flow Builder Modal */}
        <Dialog open={showAIModal} onOpenChange={setShowAIModal}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-primary" />
                AI Flow Builder
              </DialogTitle>
              <DialogDescription>
                AI Flow Builder is an upcoming feature.
              </DialogDescription>
            </DialogHeader>
            <div className="py-8">
              <Card className="border-2 border-dashed border-primary/30 bg-muted/30">
                <CardContent className="py-12">
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
                      <Sparkles className="w-10 h-10 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold">AI Flow Builder (Upcoming Feature)</h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      Soon you'll be able to generate complete automation flows using natural language descriptions. 
                      Stay tuned for this powerful feature!
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </DialogContent>
        </Dialog>

        {/* Loading State */}
        {loading && (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-muted rounded-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
            <h3 className="text-xl font-semibold mb-2">Loading your flows...</h3>
            <p className="text-muted-foreground">Please wait while we fetch your automation flows</p>
          </div>
        )}

        {/* Templates Grid */}
        {!loading && flows && flows.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {flows.map((flow) => (
              <Card key={flow._id || Math.random()} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{flow.name || 'Untitled Flow'}</CardTitle>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={(flow.status === 'active' || flow.isActive) ? "default" : "secondary"}>
                          {(flow.status === 'active' || flow.isActive) ? 'Active' : 'Draft'}
                        </Badge>
                        {(flow.status === 'active' || flow.isActive) && <Play className="w-4 h-4 text-green-600" />}
                      </div>
                    </div>
                    <Settings className="w-4 h-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    <div className="text-sm text-muted-foreground">
                      {(flow.nodes || []).length} nodes • {(flow.edges || []).length} connections
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => onSelectFlow(flow)}
                        className="flex-1"
                        variant="outline"
                      >
                        Edit Flow
                      </Button>
                      {flow._id && (
                        <>
                          <Button
                            onClick={(e) => handleToggleClick(e, flow._id!, (flow.status === 'active' || flow.isActive) || false)}
                            variant={(flow.status === 'active' || flow.isActive) ? "default" : "secondary"}
                            size="sm"
                            disabled={isToggling}
                            className="min-w-[80px]"
                          >
                            <Power className="w-4 h-4 mr-1" />
                            {isToggling ? 'Loading...' : ((flow.status === 'active' || flow.isActive) ? 'Active' : 'Draft')}
                          </Button>
                           {(!isAgent || permissions.updateflow) && (
                             <Button
                               onClick={(e) => handleDeleteClick(e, flow._id!)}
                               variant="ghost"
                               size="sm"
                               className="text-destructive hover:text-destructive hover:bg-destructive/10"
                             >
                               <Trash2 className="w-4 h-4" />
                             </Button>
                           )}
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && (!flows || flows.length === 0) && (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-muted rounded-full flex items-center justify-center">
              <Settings className="w-12 h-12 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-2">No flows created yet</h3>
            <p className="text-muted-foreground mb-6">Get started by creating your first automation flow</p>
            <div className="flex justify-center gap-4">
              <Button onClick={onCreateNew} className="gradient-primary">
                <Plus className="w-4 h-4 mr-2" />
                Create New Flow
              </Button>
              <Button onClick={onCreateSample} variant="outline">
                <Sparkles className="w-4 h-4 mr-2" />
                Sample Flow
              </Button>
            </div>
          </div>
        )}

        {/* Debug Info (only in development) */}
        {/*process.env.NODE_ENV === 'development' && (
          <div className="mt-8 p-4 bg-muted rounded-lg text-sm">
            <strong>Debug Info:</strong>
            <ul className="mt-2 space-y-1">
              <li>Loading: {loading ? 'true' : 'false'}</li>
              <li>Error: {error || 'none'}</li>
              <li>Flows count: {flows?.length || 0}</li>
              <li>Flows data: {JSON.stringify(flows, null, 2)}</li>
            </ul>
          </div>
        )*/}
      </div>
    </div>
  );
};
