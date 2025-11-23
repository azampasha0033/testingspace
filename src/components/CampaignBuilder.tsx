
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ImagePopup } from '@/components/ImagePopup';
import { useChats } from '@/hooks/useChats';
import { SubscriptionUpgradePrompt } from '@/components/SubscriptionUpgradePrompt';
import { useSubscriptionStatus } from '@/hooks/useSubscriptionStatus';
import { 
  Users, 
  FileText, 
  Calendar, 
  CheckCircle, 
  Upload,
  Tag,
  Image,
  Video,
  File,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';

interface CampaignData {
  audience: {
    type: 'tags' | 'csv' | 'recipients';
    tags: string[];
    csvFile: File | null;
    selectedRecipients: string[];
    count: number;
  };
  message: {
    template: string;
    customText: string;
    media: File | null;
    mediaType: 'image' | 'video' | 'document' | null;
  };
  schedule: {
    type: 'now' | 'scheduled';
    date: string;
    time: string;
  };
}

const availableTags = ['VIP Customers', 'New Leads', 'Inactive Users', 'Premium Members', 'Newsletter Subscribers'];

const messageTemplates = [
  { id: 1, name: 'Welcome Message', content: 'Welcome to our service! We\'re excited to have you on board.' },
  { id: 2, name: 'Product Update', content: 'Check out our latest product updates and features.' },
  { id: 3, name: 'Promotional Offer', content: 'Special discount just for you! Use code SAVE20 for 20% off.' },
  { id: 4, name: 'Event Invitation', content: 'You\'re invited to our exclusive event. Don\'t miss out!' },
];

export const CampaignBuilder = () => {
  const { chats, loading: chatsLoading, error: chatsError } = useChats();
  const subscriptionStatus = useSubscriptionStatus();
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  
  // Convert chats to contacts format (same as ContactsManager)
  const contacts = chats
    .filter(chat => chat.id && typeof chat.id === 'string' && chat.id.includes('@c.us')) // Only individual contacts
    .map(chat => ({
      id: chat.id,
      name: chat.name,
      phone: chat.phone || chat.id,
      profilePicUrl: chat.profilePicUrl,
    }));
  
  console.log('CampaignBuilder - Total chats:', chats.length);
  console.log('CampaignBuilder - Filtered contacts:', contacts.length);
  console.log('CampaignBuilder - Sample contacts:', contacts.slice(0, 3));
  
  const [currentStep, setCurrentStep] = useState(1);
  const [campaignData, setCampaignData] = useState<CampaignData>({
    audience: { type: 'tags', tags: [], csvFile: null, selectedRecipients: [], count: 0 },
    message: { template: '', customText: '', media: null, mediaType: null },
    schedule: { type: 'now', date: '', time: '' }
  });

  const steps = [
    { number: 1, title: 'Select Audience', icon: Users },
    { number: 2, title: 'Choose Message', icon: FileText },
    { number: 3, title: 'Schedule', icon: Calendar },
    { number: 4, title: 'Review & Confirm', icon: CheckCircle }
  ];

  const handleTagToggle = (tag: string) => {
    setCampaignData(prev => ({
      ...prev,
      audience: {
        ...prev.audience,
        tags: prev.audience.tags.includes(tag)
          ? prev.audience.tags.filter(t => t !== tag)
          : [...prev.audience.tags, tag]
      }
    }));
  };

  const handleRecipientToggle = (contactId: string) => {
    setCampaignData(prev => {
      const currentRecipients = prev.audience.selectedRecipients;
      const isSelected = currentRecipients.includes(contactId);
      
      if (isSelected) {
        return {
          ...prev,
          audience: {
            ...prev.audience,
            selectedRecipients: currentRecipients.filter(id => id !== contactId)
          }
        };
      } else if (currentRecipients.length < 20) {
        return {
          ...prev,
          audience: {
            ...prev.audience,
            selectedRecipients: [...currentRecipients, contactId]
          }
        };
      }
      
      return prev;
    });
  };

  const handleFileUpload = (file: File, type: 'csv' | 'media') => {
    if (type === 'csv') {
      setCampaignData(prev => ({
        ...prev,
        audience: { ...prev.audience, csvFile: file, count: contacts.length }
      }));
    } else {
      const mediaType = file.type.startsWith('image/') ? 'image' : 
                       file.type.startsWith('video/') ? 'video' : 'document';
      setCampaignData(prev => ({
        ...prev,
        message: { ...prev.message, media: file, mediaType }
      }));
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <Tabs value={campaignData.audience.type} onValueChange={(value) => 
              setCampaignData(prev => ({ ...prev, audience: { ...prev.audience, type: value as 'tags' | 'csv' } }))
            }>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="tags">Select by Tags</TabsTrigger>
                <TabsTrigger value="csv">Upload CSV</TabsTrigger>
              </TabsList>
              
              <TabsContent value="tags" className="space-y-4">
                <div>
                  <Label>Available Tags</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {availableTags.map(tag => (
                      <Badge
                        key={tag}
                        variant={campaignData.audience.tags.includes(tag) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => handleTagToggle(tag)}
                      >
                        <Tag className="w-3 h-3 mr-1" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
                {campaignData.audience.tags.length > 0 && (
                  <div className="p-4 bg-accent/10 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Estimated audience: <span className="font-medium">{contacts.length} contacts</span>
                    </p>
                  </div>
                )}
                <div className="p-4 bg-muted/50 rounded-lg">
                  {chatsLoading ? (
                    <p className="text-sm text-muted-foreground">Loading contacts...</p>
                  ) : chatsError ? (
                    <p className="text-sm text-destructive">Error loading contacts: {chatsError}</p>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground mb-2">
                        Total available contacts: <span className="font-medium">{contacts.length}</span>
                      </p>
                      {contacts.length > 0 ? (
                          <div className="text-xs text-muted-foreground">
                            <p className="mb-1">Contact numbers:</p>
                             <div className="max-h-32 overflow-y-auto space-y-1">
                              {contacts.slice(0, 10).map((contact, index) => (
                                <div key={index} className="flex items-center space-x-2">
                                  <Avatar 
                                    className="w-6 h-6 cursor-pointer hover:opacity-80 transition-opacity"
                                    onClick={() => contact.profilePicUrl && setFullscreenImage(contact.profilePicUrl)}
                                  >
                                    {contact.profilePicUrl && (
                                      <AvatarImage src={contact.profilePicUrl} alt={contact.name} />
                                    )}
                                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                      {(contact.name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="font-mono">
                                    {contact.phone?.replace('@c.us', '') || 'Unknown'}
                                  </span>
                                </div>
                              ))}
                              {contacts.length > 10 && (
                                <div className="text-muted-foreground">... and {contacts.length - 10} more</div>
                              )}
                            </div>
                          </div>
                      ) : (
                        <p className="text-sm text-muted-foreground">No contacts found</p>
                      )}
                    </>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="recipients" className="space-y-4">
                <div>
                  <Label>Select Recipients (Max 20)</Label>
                  <div className="mt-2 p-4 border rounded-lg">
                    <p className="text-sm text-muted-foreground mb-3">
                      Selected: {campaignData.audience.selectedRecipients.length} / 20
                    </p>
                    {chatsLoading ? (
                      <p className="text-sm text-muted-foreground">Loading contacts...</p>
                    ) : chatsError ? (
                      <p className="text-sm text-destructive">Error loading contacts: {chatsError}</p>
                    ) : contacts.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No contacts available</p>
                    ) : (
                      <div className="max-h-96 overflow-y-auto space-y-2">
                        {contacts.map((contact) => {
                          const isSelected = campaignData.audience.selectedRecipients.includes(contact.id);
                          const isDisabled = !isSelected && campaignData.audience.selectedRecipients.length >= 20;
                          
                          return (
                            <div
                              key={contact.id}
                              className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                                isSelected 
                                  ? 'border-primary bg-primary/5' 
                                  : isDisabled
                                  ? 'opacity-50 cursor-not-allowed'
                                  : 'hover:bg-accent/5'
                              }`}
                              onClick={() => !isDisabled && handleRecipientToggle(contact.id)}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                disabled={isDisabled}
                                onChange={() => {}}
                                className="w-4 h-4"
                              />
                              <Avatar 
                                className="w-8 h-8 cursor-pointer hover:opacity-80 transition-opacity"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  contact.profilePicUrl && setFullscreenImage(contact.profilePicUrl);
                                }}
                              >
                                {contact.profilePicUrl && (
                                  <AvatarImage src={contact.profilePicUrl} alt={contact.name} />
                                )}
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                  {(contact.name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <p className="font-medium text-sm">{contact.name || 'Unknown'}</p>
                                <p className="text-xs text-muted-foreground font-mono">
                                  {contact.phone?.replace('@c.us', '') || 'Unknown'}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  {campaignData.audience.selectedRecipients.length >= 20 && (
                    <p className="text-sm text-amber-600 mt-2">
                      ⚠️ Maximum 20 recipients selected
                    </p>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="csv" className="space-y-4">
                <div>
                  <Label>Upload CSV File</Label>
                  <div className="mt-2 border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                    <Upload className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">
                      Drop your CSV file here or click to upload
                    </p>
                    <input
                      type="file"
                      accept=".csv"
                      className="hidden"
                      id="csv-upload"
                      onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'csv')}
                    />
                    <Button variant="outline" onClick={() => document.getElementById('csv-upload')?.click()}>
                      Choose File
                    </Button>
                  </div>
                  {campaignData.audience.csvFile && (
                    <div className="p-4 bg-accent/10 rounded-lg">
                      <p className="text-sm">
                        <span className="font-medium">{campaignData.audience.csvFile.name}</span> uploaded
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Estimated contacts: <span className="font-medium">{campaignData.audience.count}</span>
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <Label>Choose Template</Label>
              <div className="grid gap-3 mt-2">
                {messageTemplates.map(template => (
                  <div
                    key={template.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      campaignData.message.template === template.name ? 'border-primary bg-accent/10' : 'hover:bg-accent/5'
                    }`}
                    onClick={() => setCampaignData(prev => ({
                      ...prev,
                      message: { ...prev.message, template: template.name, customText: template.content }
                    }))}
                  >
                    <h4 className="font-medium">{template.name}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{template.content}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>Custom Message</Label>
              <Textarea
                value={campaignData.message.customText}
                onChange={(e) => setCampaignData(prev => ({
                  ...prev,
                  message: { ...prev.message, customText: e.target.value }
                }))}
                placeholder="Type your custom message here..."
                className="mt-2"
                rows={4}
              />
            </div>

            <div>
              <Label>Add Media (Optional)</Label>
              <div className="mt-2 border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                <div className="flex justify-center space-x-4 mb-4">
                  <Image className="w-8 h-8 text-gray-400" />
                  <Video className="w-8 h-8 text-gray-400" />
                  <File className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  Add images, videos, or documents
                </p>
                <input
                  type="file"
                  accept="image/*,video/*,.pdf,.doc,.docx"
                  className="hidden"
                  id="media-upload"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'media')}
                />
                <Button variant="outline" onClick={() => document.getElementById('media-upload')?.click()}>
                  Upload Media
                </Button>
              </div>
              {campaignData.message.media && (
                <div className="p-4 bg-accent/10 rounded-lg mt-2">
                  <p className="text-sm">
                    <span className="font-medium">{campaignData.message.media.name}</span> uploaded
                    <Badge variant="outline" className="ml-2">{campaignData.message.mediaType}</Badge>
                  </p>
                </div>
              )}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <Tabs value={campaignData.schedule.type} onValueChange={(value) =>
              setCampaignData(prev => ({ ...prev, schedule: { ...prev.schedule, type: value as 'now' | 'scheduled' } }))
            }>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="now">Send Now</TabsTrigger>
                <TabsTrigger value="scheduled">Schedule</TabsTrigger>
              </TabsList>
              
              <TabsContent value="now" className="space-y-4">
                <div className="p-6 bg-accent/10 rounded-lg text-center">
                  <Calendar className="w-12 h-12 mx-auto text-primary mb-4" />
                  <h3 className="font-medium mb-2">Send Immediately</h3>
                  <p className="text-sm text-muted-foreground">
                    Your campaign will be sent immediately after confirmation
                  </p>
                </div>
              </TabsContent>
              
              <TabsContent value="scheduled" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={campaignData.schedule.date}
                      onChange={(e) => setCampaignData(prev => ({
                        ...prev,
                        schedule: { ...prev.schedule, date: e.target.value }
                      }))}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label>Time</Label>
                    <Input
                      type="time"
                      value={campaignData.schedule.time}
                      onChange={(e) => setCampaignData(prev => ({
                        ...prev,
                        schedule: { ...prev.schedule, time: e.target.value }
                      }))}
                      className="mt-2"
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="p-6 bg-accent/10 rounded-lg">
              <h3 className="font-medium mb-4">Campaign Summary</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium">Audience</h4>
                  <p className="text-sm text-muted-foreground">
                    {campaignData.audience.type === 'tags' 
                      ? `${campaignData.audience.tags.join(', ')} (${campaignData.audience.tags.length * 150} contacts)`
                      : `CSV file: ${campaignData.audience.csvFile?.name} (${campaignData.audience.count} contacts)`
                    }
                  </p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium">Message</h4>
                  <p className="text-sm text-muted-foreground">
                    {campaignData.message.template && `Template: ${campaignData.message.template}`}
                  </p>
                  <p className="text-sm mt-1 p-2 bg-white rounded border">
                    {campaignData.message.customText}
                  </p>
                  {campaignData.message.media && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Media: {campaignData.message.media.name} ({campaignData.message.mediaType})
                    </p>
                  )}
                </div>
                
                <div>
                  <h4 className="text-sm font-medium">Schedule</h4>
                  <p className="text-sm text-muted-foreground">
                    {campaignData.schedule.type === 'now' 
                      ? 'Send immediately'
                      : `Scheduled for ${campaignData.schedule.date} at ${campaignData.schedule.time}`
                    }
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-2 border-primary rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-6 h-6 text-primary" />
                <div>
                  <h3 className="font-medium">Ready to Send</h3>
                  <p className="text-sm text-muted-foreground">
                    Review your campaign details and confirm to proceed
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">Campaign Builder</h1>
        
        {/* Subscription Upgrade Prompt */}
        <SubscriptionUpgradePrompt 
          subscriptionData={subscriptionStatus.activeSubscription} 
          compact={true}
        />
        
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;
            
            return (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center space-x-2 ${
                  isActive ? 'text-primary' : isCompleted ? 'text-success' : 'text-muted-foreground'
                }`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                    isActive ? 'border-primary bg-primary/10' : 
                    isCompleted ? 'border-success bg-success/10' : 
                    'border-muted-foreground/20'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium">{step.title}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-12 h-0.5 mx-4 ${
                    isCompleted ? 'bg-success' : 'bg-muted-foreground/20'
                  }`} />
                )}
              </div>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Step {currentStep}: {steps[currentStep - 1].title}</CardTitle>
          </CardHeader>
          <CardContent>
            {renderStepContent()}
            
            <div className="flex justify-between mt-8">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
                disabled={currentStep === 1}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              
              {currentStep < 4 ? (
                <Button
                  onClick={() => setCurrentStep(prev => Math.min(4, prev + 1))}
                  className="gradient-primary"
                >
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button className="gradient-primary">
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Launch Campaign
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Image Popup */}
      <ImagePopup 
        imageUrl={fullscreenImage}
        isOpen={!!fullscreenImage}
        onClose={() => setFullscreenImage(null)}
        alt="Contact Profile Image"
      />
    </div>
  );
};
