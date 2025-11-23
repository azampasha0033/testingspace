
import React, { useState } from 'react';
import { Plus, Trash2, Tag, Search, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useLabels } from '@/hooks/useLabels';
import { Label } from '@/services/labelsService';

const colorOptions = [
  '#FFD700', '#4CAF50', '#FF9800', '#2196F3', '#9C27B0', '#F44336', 
  '#00BCD4', '#795548', '#607D8B', '#E91E63', '#3F51B5', '#009688'
];

export const LabelsManager = () => {
  const {
    labels,
    loading,
    error,
    createLabel,
    deleteLabel,
    isCreating,
    isDeleting
  } = useLabels();

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    color: colorOptions[0]
  });

  const filteredLabels = labels.filter(label =>
    label.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateLabel = () => {
    if (formData.name.trim()) {
      createLabel({
        name: formData.name.trim(),
        color: formData.color
      });
      setFormData({ name: '', color: colorOptions[0] });
      setIsCreateModalOpen(false);
    }
  };

  const handleDeleteLabel = (labelId: string) => {
    alert('This action can only be performed from WhatsApp.');
  };


  const LabelForm = ({ onSubmit, onCancel, submitText, isLoading }: {
    onSubmit: () => void;
    onCancel: () => void;
    submitText: string;
    isLoading: boolean;
  }) => (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Label Name</label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
          placeholder="Enter label name..."
          disabled={isLoading}
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-2">Color</label>
        <div className="flex flex-wrap gap-2">
          {colorOptions.map(color => (
            <button
              key={color}
              onClick={() => setFormData(prev => ({ ...prev, color }))}
              disabled={isLoading}
              className={`w-8 h-8 rounded-full border-2 ${
                formData.color === color ? 'border-gray-800' : 'border-gray-300'
              } disabled:opacity-50`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>
      
      <div className="flex space-x-2 justify-end">
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={onSubmit} className="gradient-primary" disabled={isLoading || !formData.name.trim()}>
          {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {submitText}
        </Button>
      </div>
    </div>
  );

  if (loading && labels.length === 0) {
    return (
      <div className="h-full bg-dashboard-bg p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
          <p>Loading labels...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full bg-dashboard-bg p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">Error: {error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-dashboard-bg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Labels Management</h1>
          <p className="text-muted-foreground">View and manage contact labels</p>
        </div>
      </div>

      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search labels..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredLabels.map((label) => (
          <Card key={label.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: label.color || '#808080' }}
                  />
                  <CardTitle className="text-lg">{label.name}</CardTitle>
                </div>
                <div className="flex space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteLabel(label.id)}
                    disabled={isDeleting}
                  >
                    {isDeleting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  ID: {label.id}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredLabels.length === 0 && !loading && (
        <div className="flex items-center justify-center h-64 text-center">
          <div>
            <Tag className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No labels found</h3>
            <p className="text-muted-foreground mb-4">
              {searchQuery ? 'Try adjusting your search' : 'Labels can be created from WhatsApp'}
            </p>
          </div>
        </div>
      )}

    </div>
  );
};
