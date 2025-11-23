import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Loader2, UserPlus, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { API_CONFIG } from '@/config/api';

interface Agent {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  status: 'active' | 'inactive';
  role: string;
}

interface ChatTransferDialogProps {
  chatId: string;
  clientId: string;
  onTransferComplete?: () => void;
  trigger?: React.ReactNode;
}

export const ChatTransferDialog: React.FC<ChatTransferDialogProps> = ({
  chatId,
  clientId,
  onTransferComplete,
  trigger
}) => {
  const [open, setOpen] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const fetchAgents = async () => {
    try {
      setLoading(true);
      const storedUser = localStorage.getItem('user');
      if (!storedUser) throw new Error('No user found');

      const user = JSON.parse(storedUser);
      
      // Use the same clientId logic as other components
      const effectiveClientId = user.role === 'agent' ? user.clientId : user._id;
      
      const headers = {
        ...API_CONFIG.COMMON_HEADERS,
        'Authorization': `Bearer ${user.token || localStorage.getItem('token')}`
      };

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/agents?clientId=${effectiveClientId}`, {
        headers
      });

      if (!response.ok) {
        throw new Error('Failed to fetch agents');
      }

      const data = await response.json();
      // Handle both direct array response and wrapped response
      const agentsArray = Array.isArray(data) ? data : (data.agents || []);
      // Filter only active agents
      const activeAgents = agentsArray.filter(agent => agent.status === 'active');
      setAgents(activeAgents);
    } catch (error) {
      console.error('Error fetching agents:', error);
      toast({
        title: "Error",
        description: "Failed to load agents. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async (agentId: string, agentName: string) => {
    try {
      setTransferring(true);
      const storedUser = localStorage.getItem('user');
      if (!storedUser) throw new Error('No user found');

      const user = JSON.parse(storedUser);
      
      // Use the same clientId logic as other components
      const effectiveClientId = user.role === 'agent' ? user.clientId : user._id;
      
      const headers = {
        ...API_CONFIG.COMMON_HEADERS,
        'Authorization': `Bearer ${user.token || localStorage.getItem('token')}`
      };

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/chats/${chatId}/assign`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          clientId: effectiveClientId,
          agentId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to transfer chat');
      }

      toast({
        title: "Success",
        description: `Chat transferred to ${agentName} successfully!`,
      });

      setOpen(false);
      onTransferComplete?.();
    } catch (error) {
      console.error('Error transferring chat:', error);
      toast({
        title: "Error",
        description: "Failed to transfer chat. Please try again.",
        variant: "destructive",
      });
    } finally {
      setTransferring(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchAgents();
    }
  }, [open]);

  const filteredAgents = agents.filter(agent =>
    agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    agent.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const defaultTrigger = (
    <Button variant="ghost" size="sm">
      <UserPlus className="h-4 w-4" />
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md" aria-describedby="transfer-chat-description">
        <DialogHeader>
          <DialogTitle>Transfer Chat</DialogTitle>
          <p id="transfer-chat-description" className="text-sm text-muted-foreground">
            Select an agent to transfer this chat conversation to.
          </p>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search agents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="ml-2">Loading agents...</span>
            </div>
          ) : (
            <ScrollArea className="h-64">
              <div className="space-y-2">
                {filteredAgents.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    No agents found
                  </div>
                ) : (
                  filteredAgents.map((agent) => (
                    <div
                      key={agent._id}
                      className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent cursor-pointer"
                      onClick={() => handleTransfer(agent._id, agent.name)}
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={`https://avatar.vercel.sh/${agent.name}.png`} />
                          <AvatarFallback>{agent.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{agent.name}</p>
                          <p className="text-xs text-muted-foreground">{agent.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                          {agent.status}
                        </Badge>
                        {transferring && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};