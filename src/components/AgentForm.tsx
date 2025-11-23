
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';

interface AgentFormProps {
  formData: {
    name: string;
    email: string;
    phoneRaw: string;
    phoneE164: string;
    password: string;
    permissions: {
      inbox: boolean;
      chats: boolean;
      message: boolean;
      campaign: boolean;
      createcampaign: boolean;
      templates: boolean;
      createtemplates: boolean;
      updatetemplates: boolean;
      deletetemplates: boolean;
      automation: boolean;
      flowlist: boolean;
      createflow: boolean;
      updateflow: boolean;
      analytics: boolean;
      contacts: boolean;
      agents: boolean;
      addagents: boolean;
      updateagents: boolean;
      deleteagents: boolean;
      labels: boolean;
      addlabels: boolean;
      updatelabels: boolean;
      deletelabels: boolean;
      subscription: boolean;
      APIKEY: boolean;
      create: boolean;
      update: boolean;
      delete: boolean;
    };
    status: 'active' | 'inactive' | 'delete';
  };
  setFormData: (data: any) => void;
  isEdit?: boolean;
}

export const AgentForm = ({ formData, setFormData, isEdit = false }: AgentFormProps) => {
  const [errors, setErrors] = useState({
    name: '',
    email: '',
    phoneRaw: '',
    phoneE164: '',
    password: ''
  });

  const validateField = (field: string, value: string) => {
    let error = '';
    
    switch (field) {
      case 'name':
        if (!value.trim()) {
          error = 'Name is required';
        } else if (!/^[A-Za-z\s]+$/.test(value)) {
          error = 'Name should only contain letters and spaces';
        }
        break;
      case 'email':
        if (!value.trim()) {
          error = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'Please enter a valid email address';
        }
        break;
      case 'phoneRaw':
        if (!value.trim()) {
          error = 'Phone number is required';
        }
        break;
      case 'phoneE164':
        if (!value.trim()) {
          error = 'Phone (E164) is required';
        } else if (!/^\+[1-9]\d{1,14}$/.test(value)) {
          error = 'Phone must be in E164 format (e.g., +923001234567)';
        }
        break;
      case 'password':
        if (!isEdit && !value.trim()) {
          error = 'Password is required';
        } else if (!isEdit && value.length < 6) {
          error = 'Password must be at least 6 characters';
        }
        break;
    }
    
    setErrors(prev => ({ ...prev, [field]: error }));
    return error === '';
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    validateField(field, value);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">
            Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            onBlur={(e) => validateField('name', e.target.value)}
            placeholder="Agent name"
            className={errors.name ? 'border-destructive' : ''}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">
            Email <span className="text-destructive">*</span>
          </Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => handleFieldChange('email', e.target.value)}
            onBlur={(e) => validateField('email', e.target.value)}
            placeholder="agent@example.com"
            className={errors.email ? 'border-destructive' : ''}
          />
          {errors.email && (
            <p className="text-xs text-destructive">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="phoneRaw">
            Phone (Raw) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phoneRaw"
            value={formData.phoneRaw}
            onChange={(e) => handleFieldChange('phoneRaw', e.target.value)}
            onBlur={(e) => validateField('phoneRaw', e.target.value)}
            placeholder="03001234567"
            className={errors.phoneRaw ? 'border-destructive' : ''}
          />
          {errors.phoneRaw && (
            <p className="text-xs text-destructive">{errors.phoneRaw}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phoneE164">
            Phone (E164) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phoneE164"
            value={formData.phoneE164}
            onChange={(e) => handleFieldChange('phoneE164', e.target.value)}
            onBlur={(e) => validateField('phoneE164', e.target.value)}
            placeholder="+923001234567"
            className={errors.phoneE164 ? 'border-destructive' : ''}
          />
          {errors.phoneE164 && (
            <p className="text-xs text-destructive">{errors.phoneE164}</p>
          )}
        </div>
      </div>

      {!isEdit && (
        <div className="space-y-2">
          <Label htmlFor="password">
            Password <span className="text-destructive">*</span>
          </Label>
          <Input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => handleFieldChange('password', e.target.value)}
            onBlur={(e) => validateField('password', e.target.value)}
            placeholder="Enter secure password (min 6 characters)"
            className={errors.password ? 'border-destructive' : ''}
          />
          {errors.password && (
            <p className="text-xs text-destructive">{errors.password}</p>
          )}
        </div>
      )}

      <div className="space-y-4">
        <Label>Permissions</Label>
        <div className="grid grid-cols-2 gap-4">
          {/* Core Permissions */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Core Access</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.inbox}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, inbox: checked }
                    })
                  }
                />
                <Label className="text-sm">Inbox</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.chats}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, chats: checked }
                    })
                  }
                />
                <Label className="text-sm">Chats</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.message}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, message: checked }
                    })
                  }
                />
                <Label className="text-sm">Messages</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.analytics}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, analytics: checked }
                    })
                  }
                />
                <Label className="text-sm">Analytics</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.contacts}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, contacts: checked }
                    })
                  }
                />
                <Label className="text-sm">Contacts</Label>
              </div>
            </div>
          </div>

          {/* Campaign Permissions */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Campaigns</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.campaign}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, campaign: checked }
                    })
                  }
                />
                <Label className="text-sm">View Campaigns</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.createcampaign}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, createcampaign: checked }
                    })
                  }
                />
                <Label className="text-sm">Create Campaigns</Label>
              </div>
            </div>
          </div>

          {/* Template Permissions */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Templates</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.templates}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, templates: checked }
                    })
                  }
                />
                <Label className="text-sm">View Templates</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.createtemplates}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, createtemplates: checked }
                    })
                  }
                />
                <Label className="text-sm">Create Templates</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.updatetemplates}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, updatetemplates: checked }
                    })
                  }
                />
                <Label className="text-sm">Update Templates</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.deletetemplates}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, deletetemplates: checked }
                    })
                  }
                />
                <Label className="text-sm">Delete Templates</Label>
              </div>
            </div>
          </div>

          {/* Automation Permissions */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Automation</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.automation}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, automation: checked }
                    })
                  }
                />
                <Label className="text-sm">View Automation</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.flowlist}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, flowlist: checked }
                    })
                  }
                />
                <Label className="text-sm">View Flow List</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.createflow}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, createflow: checked }
                    })
                  }
                />
                <Label className="text-sm">Create Flows</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.updateflow}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, updateflow: checked }
                    })
                  }
                />
                <Label className="text-sm">Update Flows</Label>
              </div>
            </div>
          </div>

          {/* Agent Management */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Agent Management</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.agents}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, agents: checked }
                    })
                  }
                />
                <Label className="text-sm">View Agents</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.addagents}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, addagents: checked }
                    })
                  }
                />
                <Label className="text-sm">Add Agents</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.updateagents}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, updateagents: checked }
                    })
                  }
                />
                <Label className="text-sm">Update Agents</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.deleteagents}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, deleteagents: checked }
                    })
                  }
                />
                <Label className="text-sm">Delete Agents</Label>
              </div>
            </div>
          </div>

          {/* Label Management */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Label Management</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.labels}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, labels: checked }
                    })
                  }
                />
                <Label className="text-sm">View Labels</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.addlabels}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, addlabels: checked }
                    })
                  }
                />
                <Label className="text-sm">Add Labels</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.updatelabels}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, updatelabels: checked }
                    })
                  }
                />
                <Label className="text-sm">Update Labels</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.deletelabels}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, deletelabels: checked }
                    })
                  }
                />
                <Label className="text-sm">Delete Labels</Label>
              </div>
            </div>
          </div>

          {/* System Access */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">System Access</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.subscription}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, subscription: checked }
                    })
                  }
                />
                <Label className="text-sm">Subscription</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.APIKEY}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, APIKEY: checked }
                    })
                  }
                />
                <Label className="text-sm">API Keys</Label>
              </div>
            </div>
          </div>

          {/* Legacy Permissions */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Legacy Permissions</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.create}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, create: checked }
                    })
                  }
                />
                <Label className="text-sm">Create</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.update}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, update: checked }
                    })
                  }
                />
                <Label className="text-sm">Update</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.permissions.delete}
                  onCheckedChange={(checked) => 
                    setFormData({ 
                      ...formData, 
                      permissions: { ...formData.permissions, delete: checked }
                    })
                  }
                />
                <Label className="text-sm">Delete</Label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Status</Label>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Switch
              checked={formData.status === 'active'}
              onCheckedChange={(checked) => 
                setFormData({ ...formData, status: checked ? 'active' : 'inactive' })
              }
            />
            <Label>{formData.status === 'active' ? 'Active' : 'Inactive'}</Label>
          </div>
        </div>
      </div>
    </div>
  );
};
