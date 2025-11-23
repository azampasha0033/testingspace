import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Users, Shield, Phone, Mail, User, LogIn, Archive } from 'lucide-react';
import { API_CONFIG } from '@/config/api';
import { AgentForm } from './AgentForm';
import { getClientIdByRole } from '@/utils/roleUtils';

interface AgentPermissions {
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
}

interface Agent {
  _id: string;
  clientId: string;
  name: string;
  email: string;
  phoneRaw: string;
  phoneE164: string;
  permissions: AgentPermissions;
  status: 'active' | 'inactive' | 'delete';
  createdAt: string;
  updatedAt: string;
}

export const AgentsManager = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [activeTab, setActiveTab] = useState('active');
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneRaw: '',
    phoneE164: '',
    password: '',
    permissions: {
      inbox: false,
      chats: false,
      message: false,
      campaign: false,
      createcampaign: false,
      templates: false,
      createtemplates: false,
      updatetemplates: false,
      deletetemplates: false,
      automation: false,
      flowlist: false,
      createflow: false,
      updateflow: false,
      analytics: false,
      contacts: false,
      agents: false,
      addagents: false,
      updateagents: false,
      deleteagents: false,
      labels: false,
      addlabels: false,
      updatelabels: false,
      deletelabels: false,
      subscription: false,
      APIKEY: false,
      create: true,
      update: true,
      delete: false
    },
    status: 'active' as 'active' | 'inactive' | 'delete'
  });

  // Helper function to get clientId and agentId if logged in as agent
  const getClientId = () => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) return null;
    try {
      const user = JSON.parse(storedUser);
      return getClientIdByRole(user);
    } catch {
      return null;
    }
  };

  const getAgentId = () => {
    const loginType = localStorage.getItem('loginType');
    if (loginType === 'agent') {
      return localStorage.getItem('agent_id');
    }
    return null;
  };

  // Helper function to build API headers with agent authentication
  const getApiHeaders = () => {
    const headers = { ...API_CONFIG.COMMON_HEADERS };
    const agentId = getAgentId();
    if (agentId) {
      headers['X-Agent-ID'] = agentId;
    }
    return headers;
  };

  // Fetch all agents using GET method with clientId as query parameter
  const fetchAgents = async () => {
    const clientId = getClientId();
    if (!clientId) {
      toast({
        title: "Error",
        description: "Client ID not found. Please login again.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/agents?clientId=${clientId}`, {
        method: 'GET',
        headers: getApiHeaders()
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch agents');
      }

      // Handle different response structures
      const agentsData = data.agents || data.data || data || [];
      setAgents(Array.isArray(agentsData) ? agentsData : []);
    } catch (error) {
      console.error('Error fetching agents:', error);
      toast({
        title: "Error",
        description: "Failed to fetch agents. Please try again.",
        variant: "destructive",
      });
      setAgents([]);
    } finally {
      setLoading(false);
    }
  };

  // Create agent using POST method
  const createAgent = async () => {
    const clientId = getClientId();
    if (!clientId) return;

    // Validate required fields
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Name is required",
        variant: "destructive",
      });
      return;
    }

    if (!/^[A-Za-z\s]+$/.test(formData.name)) {
      toast({
        title: "Validation Error",
        description: "Name should only contain letters and spaces",
        variant: "destructive",
      });
      return;
    }

    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    if (!formData.phoneRaw.trim()) {
      toast({
        title: "Validation Error",
        description: "Phone number is required",
        variant: "destructive",
      });
      return;
    }

    if (!formData.phoneE164.trim() || !/^\+[1-9]\d{1,14}$/.test(formData.phoneE164)) {
      toast({
        title: "Validation Error",
        description: "Phone (E164) is required and must be in correct format (e.g., +923001234567)",
        variant: "destructive",
      });
      return;
    }

    if (!formData.password.trim() || formData.password.length < 6) {
      toast({
        title: "Validation Error",
        description: "Password is required and must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    // Filter permissions to only include selected ones (true values)
    const selectedPermissions = Object.entries(formData.permissions)
      .filter(([_, value]) => value === true)
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});

    const payload: any = {
      clientId,
      name: formData.name,
      email: formData.email,
      phoneRaw: formData.phoneRaw,
      phoneE164: formData.phoneE164,
      password: formData.password,
      permissions: selectedPermissions,
      status: formData.status
    };

    // Add agent ID if logged in as agent
    const agentId = getAgentId();
    if (agentId) {
      payload.agentId = agentId;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/agents`, {
        method: 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create agent');
      }

      toast({
        title: "Success",
        description: "Agent created successfully!",
      });

      setIsCreateDialogOpen(false);
      resetForm();
      fetchAgents();
    } catch (error) {
      console.error('Error creating agent:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create agent. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Update agent using PATCH method
  const updateAgent = async () => {
    if (!selectedAgent) return;
    
    const clientId = getClientId();
    if (!clientId) return;

    // Validate required fields
    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Name is required",
        variant: "destructive",
      });
      return;
    }

    if (!/^[A-Za-z\s]+$/.test(formData.name)) {
      toast({
        title: "Validation Error",
        description: "Name should only contain letters and spaces",
        variant: "destructive",
      });
      return;
    }

    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast({
        title: "Validation Error",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }

    if (!formData.phoneRaw.trim()) {
      toast({
        title: "Validation Error",
        description: "Phone number is required",
        variant: "destructive",
      });
      return;
    }

    if (!formData.phoneE164.trim() || !/^\+[1-9]\d{1,14}$/.test(formData.phoneE164)) {
      toast({
        title: "Validation Error",
        description: "Phone (E164) is required and must be in correct format (e.g., +923001234567)",
        variant: "destructive",
      });
      return;
    }

    // Validate password if provided
    if (formData.password && formData.password.length < 6) {
      toast({
        title: "Validation Error",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    // Filter permissions to only include selected ones (true values)
    const selectedPermissions = Object.entries(formData.permissions)
      .filter(([_, value]) => value === true)
      .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {});

    const payload: any = {
      clientId,
      name: formData.name,
      email: formData.email,
      phoneRaw: formData.phoneRaw,
      phoneE164: formData.phoneE164,
      permissions: selectedPermissions,
      status: formData.status,
      ...(formData.password && { password: formData.password }) // Only include password if provided
    };

    // Add agent ID if logged in as agent
    const agentId = getAgentId();
    if (agentId) {
      payload.agentId = agentId;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/agents/${selectedAgent._id}?clientId=${clientId}`, {
        method: 'PATCH',
        headers: getApiHeaders(),
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to update agent');
      }

      toast({
        title: "Success",
        description: "Agent updated successfully!",
      });

      setIsEditDialogOpen(false);
      setSelectedAgent(null);
      resetForm();
      fetchAgents();
    } catch (error) {
      console.error('Error updating agent:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update agent. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Delete agent using DELETE method
  const deleteAgent = async (agentId: string) => {
    const clientId = getClientId();
    if (!clientId) return;

    if (!confirm('Are you sure you want to delete this agent?')) return;

    setLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/agents/${agentId}?clientId=${clientId}`, {
        method: 'DELETE',
        headers: getApiHeaders()
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to delete agent');
      }

      toast({
        title: "Success",
        description: "Agent deleted successfully!",
      });

      fetchAgents();
    } catch (error) {
      console.error('Error deleting agent:', error);
      toast({
        title: "Error",
        description: "Failed to delete agent. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phoneRaw: '',
      phoneE164: '',
      password: '',
      permissions: {
        inbox: false,
        chats: false,
        message: false,
        campaign: false,
        createcampaign: false,
        templates: false,
        createtemplates: false,
        updatetemplates: false,
        deletetemplates: false,
        automation: false,
        flowlist: false,
        createflow: false,
        updateflow: false,
        analytics: false,
        contacts: false,
        agents: false,
        addagents: false,
        updateagents: false,
        deleteagents: false,
        labels: false,
        addlabels: false,
        updatelabels: false,
        deletelabels: false,
        subscription: false,
        APIKEY: false,
        create: true,
        update: true,
        delete: false
      },
      status: 'active'
    });
  };

  // Open edit dialog
  const openEditDialog = (agent: Agent) => {
    setSelectedAgent(agent);
    setFormData({
      name: agent.name,
      email: agent.email,
      phoneRaw: agent.phoneRaw,
      phoneE164: agent.phoneE164,
      password: '', // Don't pre-fill password for security
      permissions: agent.permissions,
      status: agent.status
    });
    setIsEditDialogOpen(true);
  };

  // Filter agents by status
  const activeAgents = agents.filter(agent => agent.status === 'active');
  const inactiveAgents = agents.filter(agent => agent.status === 'inactive');
  const deletedAgents = agents.filter(agent => agent.status === 'delete');

  // Render agent table
  const renderAgentTable = (agentList: Agent[], emptyMessage: string, emptyIcon: any) => {
    if (agentList.length === 0) {
      return (
        <div className="text-center py-8">
          {emptyIcon}
          <p className="text-muted-foreground mb-4">{emptyMessage}</p>
          {activeTab === 'active' && (
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Agent
            </Button>
          )}
        </div>
      );
    }

    return (
      <div className="overflow-x-auto w-full">
        <Table className="min-w-full">
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-[140px] w-auto">Name</TableHead>
              <TableHead className="min-w-[180px] w-auto hidden sm:table-cell">Contact</TableHead>
              <TableHead className="min-w-[120px] w-auto hidden md:table-cell">Permissions</TableHead>
              <TableHead className="min-w-[80px] w-auto">Status</TableHead>
              <TableHead className="min-w-[90px] w-auto hidden lg:table-cell">Created</TableHead>
              <TableHead className="min-w-[80px] w-auto">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {agentList.map((agent) => (
              <TableRow key={agent._id}>
                <TableCell className="font-medium p-2 sm:p-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <User className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                    </div>
                    <div className="min-w-0 max-w-[100px] sm:max-w-none">
                      <p className="font-medium truncate text-sm sm:text-base">{agent.name}</p>
                      <p className="text-xs text-muted-foreground sm:hidden truncate">{agent.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell p-2 sm:p-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1 text-xs sm:text-sm">
                      <Mail className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                      <span className="truncate max-w-[120px] sm:max-w-[150px]">{agent.email}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs sm:text-sm text-muted-foreground">
                      <Phone className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate max-w-[120px]">{agent.phoneRaw}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell p-2 sm:p-4">
                  <div className="flex flex-wrap gap-1 max-w-[120px] lg:max-w-[180px]">
                    {Object.entries(agent.permissions)
                      .filter(([_, value]) => value === true)
                      .slice(0, 2)
                      .map(([key]) => (
                        <Badge key={key} variant="secondary" className="text-xs">
                          {key.slice(0, 6)}
                        </Badge>
                      ))}
                    {Object.entries(agent.permissions).filter(([_, value]) => value === true).length > 2 && (
                      <Badge variant="outline" className="text-xs">
                        +{Object.entries(agent.permissions).filter(([_, value]) => value === true).length - 2}
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="p-2 sm:p-4">
                  <Badge 
                    variant={
                      agent.status === 'active' ? 'default' : 
                      agent.status === 'delete' ? 'destructive' : 'secondary'
                    }
                    className="text-xs"
                  >
                    <span className="hidden sm:inline">
                      {agent.status === 'delete' ? 'Deleted' : 
                       agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
                    </span>
                    <span className="sm:hidden">
                      {agent.status === 'delete' ? 'Del' : 
                       agent.status === 'active' ? 'Act' : 'Inact'}
                    </span>
                  </Badge>
                </TableCell>
                <TableCell className="hidden lg:table-cell text-xs sm:text-sm text-muted-foreground p-2 sm:p-4">
                  {new Date(agent.createdAt).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </TableCell>
                <TableCell className="p-2 sm:p-4">
                  <div className="flex items-center gap-1">
                    {agent.status !== 'delete' && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(agent)}
                          className="h-6 w-6 sm:h-8 sm:w-8 p-0"
                        >
                          <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteAgent(agent._id)}
                          className="h-6 w-6 sm:h-8 sm:w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  // Load agents on component mount
  useEffect(() => {
    fetchAgents();
  }, []);

    return (
      <div className="space-y-4 sm:space-y-6 p-3 sm:p-6 bg-dashboard-bg min-h-screen overflow-x-hidden">
        {/* Header */}
        <div className="flex flex-col gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold flex items-center gap-2">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8 text-primary flex-shrink-0" />
              <span className="truncate">Agents Management</span>
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage your team members and their permissions</p>
          </div>
          <div className="flex-shrink-0 w-full sm:w-auto">
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gradient-primary w-full sm:w-auto">
                  <Plus className="w-4 h-4 mr-2" />
                  <span className="hidden sm:inline">Add Agent</span>
                  <span className="sm:hidden">Add</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] w-[95vw] sm:w-full overflow-hidden flex flex-col">
                <DialogHeader className="flex-shrink-0">
                  <DialogTitle className="text-lg sm:text-xl">Create New Agent</DialogTitle>
                  <DialogDescription className="text-sm">
                    Add a new team member with specific permissions
                  </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto px-1">
                  <AgentForm formData={formData} setFormData={setFormData} isEdit={false} />
                </div>
                <div className="flex flex-col sm:flex-row justify-end gap-2 flex-shrink-0 pt-4 border-t">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)} className="order-2 sm:order-1">
                    Cancel
                  </Button>
                  <Button onClick={createAgent} disabled={loading} className="order-1 sm:order-2">
                    {loading ? 'Creating...' : 'Create Agent'}
                  </Button>
                </div>
              </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Total</CardTitle>
            <Users className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
          </CardHeader>
          <CardContent className="pb-2">
            <div className="text-lg sm:text-2xl font-bold">{agents.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Active</CardTitle>
            <User className="h-3 w-3 sm:h-4 sm:w-4 text-success" />
          </CardHeader>
          <CardContent className="pb-2">
            <div className="text-lg sm:text-2xl font-bold">{activeAgents.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Deleted</CardTitle>
            <Archive className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
          </CardHeader>
          <CardContent className="pb-2">
            <div className="text-lg sm:text-2xl font-bold">{deletedAgents.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Admin</CardTitle>
            <Shield className="h-3 w-3 sm:h-4 sm:w-4 text-warning" />
          </CardHeader>
          <CardContent className="pb-2">
            <div className="text-lg sm:text-2xl font-bold">
              {agents.filter(agent => agent.permissions.delete).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Agents Table with Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Agents</CardTitle>
          <CardDescription>
            Manage your team members, their permissions, and status
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="px-3 sm:px-6 pt-6">
              <TabsList className="grid w-full grid-cols-3 h-auto">
                <TabsTrigger value="active" className="text-xs sm:text-sm px-2 py-2">
                  <span className="hidden sm:inline">Active</span>
                  <span className="sm:hidden">Act</span>
                  <span className="ml-1">({activeAgents.length})</span>
                </TabsTrigger>
                <TabsTrigger value="inactive" className="text-xs sm:text-sm px-2 py-2">
                  <span className="hidden sm:inline">Inactive</span>
                  <span className="sm:hidden">Inact</span>
                  <span className="ml-1">({inactiveAgents.length})</span>
                </TabsTrigger>
                <TabsTrigger value="deleted" className="text-xs sm:text-sm px-2 py-2">
                  <span className="hidden sm:inline">Deleted</span>
                  <span className="sm:hidden">Del</span>
                  <span className="ml-1">({deletedAgents.length})</span>
                </TabsTrigger>
              </TabsList>
            </div>
            
            <div className="mt-4 px-3 sm:px-6 pb-6">
              <TabsContent value="active" className="mt-0">
                {loading ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground">Loading agents...</p>
                  </div>
                ) : (
                  renderAgentTable(
                    activeAgents,
                    "No active agents found",
                    <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  )
                )}
              </TabsContent>
              
              <TabsContent value="inactive" className="mt-0">
                {renderAgentTable(
                  inactiveAgents,
                  "No inactive agents found",
                  <User className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                )}
              </TabsContent>
              
              <TabsContent value="deleted" className="mt-0">
                {renderAgentTable(
                  deletedAgents,
                  "No deleted agents found",
                  <Archive className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                )}
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] w-[95vw] sm:w-full overflow-hidden flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="text-lg sm:text-xl">Edit Agent</DialogTitle>
            <DialogDescription className="text-sm">
              Update agent information and permissions
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-1">
            <AgentForm formData={formData} setFormData={setFormData} isEdit={true} />
          </div>
          <div className="flex flex-col sm:flex-row justify-end gap-2 flex-shrink-0 pt-4 border-t">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="order-2 sm:order-1">
              Cancel
            </Button>
            <Button onClick={updateAgent} disabled={loading} className="order-1 sm:order-2">
              {loading ? 'Updating...' : 'Update Agent'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
