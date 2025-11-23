import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from '@/components/ui/use-toast';
import { CompactPagination } from '@/components/ui/compact-pagination';
import { CalendarIcon, Clock, Send, Users, MessageSquare, Trash2, Search, Eye, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useContacts } from '@/hooks/useContacts';
import { TemplateSelector } from '@/components/TemplateSelector';
import { EmojiPickerComponent } from '@/components/EmojiPicker';
import { Template } from '@/services/templatesService';
import { getClientIdByRole } from '@/utils/roleUtils';
import { API_CONFIG } from '@/config/api';

interface Contact {
  chatId: string;
  name?: string;
}

interface ScheduledMessage {
  totalMessages: number;
  sentMessages: number;
  failedMessages: number;
  sendAt: string;
  createdAt: string;
  scheduleName: string | null;
  failedNumbers: Array<{
    chatId: string;
    reason: string | null;
  }>;
  progress: string;
  message?: string;
}

const getClientId = () => {
  const storedUser = localStorage.getItem('user');
  if (!storedUser) return null;
  try {
    const user = JSON.parse(storedUser);
    return user._id;
  } catch {
    return null;
  }
};

export const MessageScheduler = () => {
  const [scheduleName, setScheduleName] = useState('');
  const [message, setMessage] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [scheduledMessages, setScheduledMessages] = useState<ScheduledMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduledMessage | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const { contacts, loading: contactsLoading } = useContacts();

  useEffect(() => {
    fetchScheduledMessages();
  }, []);

  const fetchScheduledMessages = async () => {
    const clientId = getClientId();
    if (!clientId) return;

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/schedule/summary?clientId=${clientId}`, {
        headers: {
          ...API_CONFIG.COMMON_HEADERS
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Handle the correct API response format
      if (data && Array.isArray(data.schedules)) {
        setScheduledMessages(data.schedules);
      } else if (Array.isArray(data)) {
        setScheduledMessages(data);
      } else {
        console.warn('⚠️ Unexpected API response format:', data);
        setScheduledMessages([]);
      }
    } catch (error) {
      console.error('❌ Error fetching scheduled messages:', error);
      toast({
        title: "Error",
        description: "Failed to fetch scheduled messages",
        variant: "destructive"
      });
      setScheduledMessages([]);
    }
  };

  // Filter contacts based on search term
  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    contact.phone.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Clean phone number to display format (remove @c.us)
  const cleanPhoneNumber = (phone: string) => {
    return phone.replace('@c.us', '');
  };

  // Add @c.us to phone number for API
  const formatPhoneForAPI = (phone: string) => {
    return phone.includes('@c.us') ? phone : `${phone}@c.us`;
  };

  const handleContactSelect = (contactId: string, checked: boolean) => {
    if (checked) {
      setSelectedContacts(prev => [...prev, contactId]);
    } else {
      setSelectedContacts(prev => prev.filter(id => id !== contactId));
    }
  };

  const handleSelectAll = () => {
    if (selectedContacts.length === filteredContacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(filteredContacts.map(contact => contact.id));
    }
  };

  const removeContact = (contactId: string) => {
    setSelectedContacts(prev => prev.filter(id => id !== contactId));
  };

  const handleTemplateSelect = (template: Template, action: 'use' | 'edit') => {
    if (action === 'use') {
      setMessage(template.body);
    } else if (action === 'edit') {
      setMessage(template.body);
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setMessage(prev => prev + emoji);
  };

  const scheduleMessage = async () => {
    const clientId = getClientId();
    if (!clientId || !scheduleName || !message || !selectedDate || !selectedTime || selectedContacts.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all fields and select at least one contact.",
        variant: "destructive"
      });
      return;
    }

    // Combine date and time with correct ISO format
    const [hours, minutes] = selectedTime.split(':');
    const scheduleDateTime = new Date(selectedDate);
    scheduleDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

    // Check if the selected time is in the future (at least 2 minutes from now)
    const now = new Date();
    const twoMinutesFromNow = new Date(now.getTime() + 2 * 60 * 1000);
    
    if (scheduleDateTime <= twoMinutesFromNow) {
      toast({
        title: "Invalid Schedule Time",
        description: "Please select a time at least 2 minutes from now.",
        variant: "destructive"
      });
      return;
    }

    // Format contacts for API (add @c.us)
    const formattedContacts = selectedContacts.map(contactId => ({
      chatId: formatPhoneForAPI(contactId)
    }));

    // Format date to match API requirement (2025-08-26T13:59:00.016Z)
    const isoDateString = scheduleDateTime.toISOString();

    const payload = {
      clientId,
      message,
      sendAt: isoDateString, // Properly formatted ISO string
      users: formattedContacts,
      scheduleName
    };

    setLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/schedule`, {
        method: 'POST',
        headers: {
          ...API_CONFIG.COMMON_HEADERS
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      
      if (response.ok) {
        toast({
          title: "Message Scheduled",
          description: `Message "${scheduleName}" has been scheduled successfully.`,
        });
        
        // Reset form
        setScheduleName('');
        setMessage('');
        setSelectedDate(undefined);
        setSelectedTime('');
        setSelectedContacts([]);
        setSearchTerm('');
        
        // Refresh scheduled messages immediately
        await fetchScheduledMessages();
      } else {
        throw new Error(data.message || 'Failed to schedule message');
      }
    } catch (error) {
      console.error('❌ Error scheduling message:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to schedule message",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getMinTime = () => {
    if (!selectedDate) return '';
    
    const now = new Date();
    const isToday = selectedDate.toDateString() === now.toDateString();
    
    if (isToday) {
      const twoMinutesFromNow = new Date(now.getTime() + 2 * 60 * 1000);
      const hours = twoMinutesFromNow.getHours().toString().padStart(2, '0');
      const minutes = twoMinutesFromNow.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    }
    
    return '00:00';
  };

  const getStatusBadgeVariant = (schedule: ScheduledMessage) => {
    if (schedule.sentMessages === schedule.totalMessages) return 'default'; // All sent
    if (schedule.failedMessages > 0) return 'destructive'; // Some failed
    return 'secondary'; // Pending
  };

  const getStatusText = (schedule: ScheduledMessage) => {
    if (schedule.sentMessages === schedule.totalMessages) return 'Completed';
    if (schedule.failedMessages > 0 && schedule.sentMessages > 0) return 'Partial';
    if (schedule.failedMessages === schedule.totalMessages) return 'In-Progress';
    return 'Pending';
  };

  // Pagination logic for scheduled messages
  const totalPages = Math.ceil(scheduledMessages.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedMessages = scheduledMessages.slice(startIndex, endIndex);

  return (
    <div className="space-y-6 p-6 bg-dashboard-bg min-h-screen">
      <div>
        <h1 className="text-3xl font-bold">Campaign Builder</h1>
        <p className="text-muted-foreground">Create and schedule message campaigns</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Schedule New Message */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Schedule Message
            </CardTitle>
            <CardDescription>Create a new scheduled message campaign</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="scheduleName">Campaign Name</Label>
              <Input
                id="scheduleName"
                value={scheduleName}
                onChange={(e) => setScheduleName(e.target.value)}
                placeholder="e.g., Evening Promo 012"
              />
            </div>

            <div>
              <Label htmlFor="message">Message</Label>
              <div className="space-y-2">
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter your message..."
                  rows={3}
                />
                <div className="flex items-center gap-2">
                  <TemplateSelector
                    onTemplateSelect={handleTemplateSelect}
                    buttonVariant="outline"
                    buttonText="Templates"
                    size="sm"
                  />
                  <EmojiPickerComponent
                    onEmojiSelect={handleEmojiSelect}
                    buttonVariant="outline"
                    size="sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Schedule Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      initialFocus
                      className="pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label htmlFor="time">Time</Label>
                <Input
                  id="time"
                  type="time"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  min={getMinTime()}
                />
              </div>
            </div>

            <div>
              <Label>Recipients</Label>
              
              {/* Search and Select All */}
              <div className="space-y-2 mb-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search contacts..."
                    className="pl-10"
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="select-all"
                    checked={selectedContacts.length === filteredContacts.length && filteredContacts.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                  <Label htmlFor="select-all" className="text-sm">
                    Select All ({filteredContacts.length} contacts)
                  </Label>
                </div>
              </div>

              {/* Contacts List */}
              <div className="max-h-48 overflow-y-auto border rounded-md p-2 space-y-2">
                {contactsLoading ? (
                  <div className="text-center py-4 text-muted-foreground">
                    Loading contacts...
                  </div>
                ) : filteredContacts.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    No contacts found
                  </div>
                ) : (
                  filteredContacts.map((contact) => (
                    <div key={contact.id} className="flex items-center space-x-2 p-2 hover:bg-accent rounded">
                      <Checkbox
                        id={contact.id}
                        checked={selectedContacts.includes(contact.id)}
                        onCheckedChange={(checked) => handleContactSelect(contact.id, checked as boolean)}
                      />
                      <Label htmlFor={contact.id} className="flex-1 cursor-pointer">
                        <div className="font-medium">{contact.name}</div>
                        <div className="text-sm text-muted-foreground">{cleanPhoneNumber(contact.phone)}</div>
                      </Label>
                    </div>
                  ))
                )}
              </div>

              {/* Selected Contacts */}
              {selectedContacts.length > 0 && (
                <div className="mt-3">
                  <Label className="text-sm text-muted-foreground">
                    Selected ({selectedContacts.length})
                  </Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedContacts.map((contactId) => {
                      const contact = contacts.find(c => c.id === contactId);
                      return (
                        <Badge key={contactId} variant="secondary" className="flex items-center gap-1">
                          {contact?.name || cleanPhoneNumber(contactId)}
                          <button
                            onClick={() => removeContact(contactId)}
                            className="ml-1 hover:text-destructive"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <Button onClick={scheduleMessage} disabled={loading} className="w-full">
              {loading ? (
                <Clock className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              Schedule Message
            </Button>
          </CardContent>
        </Card>

        {/* Scheduled Messages Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Scheduled Messages ({scheduledMessages.length})
            </CardTitle>
            <CardDescription>View and manage your scheduled campaigns</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {scheduledMessages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No scheduled messages found</p>
                  <p className="text-sm">Create your first campaign to get started</p>
                </div>
              ) : (
                paginatedMessages.map((schedule, index) => (
                  <div key={`${schedule.sendAt}-${index}`} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">
                          {schedule.scheduleName || `Campaign #${index + 1}`}
                        </h4>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {format(new Date(schedule.sendAt), "MMM dd, yyyy 'at' HH:mm")}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {schedule.totalMessages} recipients
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusBadgeVariant(schedule)}>
                          {getStatusText(schedule)}
                        </Badge>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedSchedule(schedule)}
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Campaign Details</DialogTitle>
                              <DialogDescription>
                                {selectedSchedule?.scheduleName || 'Campaign details'}
                              </DialogDescription>
                            </DialogHeader>
                            {selectedSchedule && (
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <Label className="text-sm font-medium">Status</Label>
                                    <Badge variant={getStatusBadgeVariant(selectedSchedule)} className="mt-1">
                                      {getStatusText(selectedSchedule)}
                                    </Badge>
                                  </div>
                                  <div>
                                    <Label className="text-sm font-medium">Progress</Label>
                                    <p className="text-sm">{selectedSchedule.progress}</p>
                                  </div>
                                  <div>
                                    <Label className="text-sm font-medium">Sent Messages</Label>
                                    <p className="text-sm text-green-600">{selectedSchedule.sentMessages}</p>
                                  </div>
                                  <div>
                                    <Label className="text-sm font-medium">Failed Messages</Label>
                                    <p className="text-sm text-red-600">{selectedSchedule.failedMessages}</p>
                                  </div>
                                  <div>
                                    <Label className="text-sm font-medium">Scheduled For</Label>
                                    <p className="text-sm">{format(new Date(selectedSchedule.sendAt), "PPP 'at' HH:mm")}</p>
                                  </div>
                                  <div>
                                    <Label className="text-sm font-medium">Created</Label>
                                    <p className="text-sm">{format(new Date(selectedSchedule.createdAt), "PPP 'at' HH:mm")}</p>
                                  </div>
                                </div>
                                
                                {selectedSchedule.failedNumbers && selectedSchedule.failedNumbers.length > 0 && (
                                  <div>
                                    <Label className="text-sm font-medium flex items-center gap-1">
                                      <AlertCircle className="w-4 h-4 text-red-500" />
                                      Failed Recipients ({selectedSchedule.failedNumbers.length})
                                    </Label>
                                    <div className="mt-2 max-h-32 overflow-y-auto">
                                      {selectedSchedule.failedNumbers.map((failed, idx) => (
                                        <div key={idx} className="text-sm p-2 border rounded text-red-600">
                                          {cleanPhoneNumber(failed.chatId)}
                                          {failed.reason && <span className="text-gray-500"> - {failed.reason}</span>}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                    
                    <div className="bg-muted/50 rounded p-2">
                      <div className="text-xs text-muted-foreground mb-1">Progress</div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-background rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all" 
                            style={{ 
                              width: `${(schedule.sentMessages / schedule.totalMessages) * 100}%` 
                            }}
                          />
                        </div>
                        <span className="text-xs font-medium">{schedule.progress}</span>
                      </div>
                    </div>

                    {schedule.sentMessages > 0 && (
                      <div className="text-xs text-green-600">
                        ✓ {schedule.sentMessages} sent successfully
                        {schedule.failedMessages > 0 && (
                          <span className="text-red-600 ml-2">
                            ✗ {schedule.failedMessages} failed
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            
            {/* Pagination */}
            {scheduledMessages.length > itemsPerPage && (
              <CompactPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                className="mt-6"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
