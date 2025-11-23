
import { useState } from 'react';
import { QrCode, Smartphone, Users, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface LoginScreenProps {
  onLogin: () => void;
}

export const LoginScreen = ({ onLogin }: LoginScreenProps) => {
  const [phoneCode, setPhoneCode] = useState('');
  const [connectedNumbers] = useState([
    { number: '+1 (555) 123-4567', name: 'Business Main', status: 'active', lastSeen: '2 minutes ago' },
    { number: '+1 (555) 987-6543', name: 'Support Line', status: 'active', lastSeen: '1 hour ago' },
    { number: '+1 (555) 555-5555', name: 'Sales Team', status: 'inactive', lastSeen: '2 days ago' },
  ]);

  const handlePhoneLogin = () => {
    if (phoneCode.length >= 6) {
      onLogin();
    }
  };

  return (
    <div className="min-h-screen gradient-landing-auth flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* QR Code Section */}
        <div className="lg:col-span-2">
          <Card className="h-full animate-slide-up">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-gradient-landing">
                Connect Your WhatsApp
              </CardTitle>
              <CardDescription className="text-lg">
                Scan the QR code with your WhatsApp Business app
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6">
              <Tabs defaultValue="qr" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="qr" className="flex items-center gap-2">
                    <QrCode className="h-4 w-4" />
                    QR Code
                  </TabsTrigger>
                  <TabsTrigger value="phone" className="flex items-center gap-2">
                    <Smartphone className="h-4 w-4" />
                    Phone Code
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="qr" className="flex flex-col items-center space-y-4">
                  <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-dashed border-primary/20">
                    <div className="w-64 h-64 bg-gradient-to-br from-primary/10 to-accent/10 rounded-xl flex items-center justify-center">
                      <QrCode className="h-32 w-32 text-primary animate-pulse" />
                    </div>
                  </div>
                  <div className="text-center space-y-2">
                    <p className="text-sm text-muted-foreground">
                      1. Open WhatsApp Business on your phone
                    </p>
                    <p className="text-sm text-muted-foreground">
                      2. Go to Settings → Business Tools → WhatsApp Web
                    </p>
                    <p className="text-sm text-muted-foreground">
                      3. Scan this QR code
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="phone" className="space-y-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone-code">Enter 6-digit code from WhatsApp</Label>
                      <Input
                        id="phone-code"
                        placeholder="123456"
                        value={phoneCode}
                        onChange={(e) => setPhoneCode(e.target.value)}
                        maxLength={6}
                        className="text-center text-xl tracking-widest"
                      />
                    </div>
                    <Button 
                      onClick={handlePhoneLogin}
                      className="w-full btn-gradient-landing hover:opacity-90 transition-opacity"
                      disabled={phoneCode.length < 6}
                    >
                      Connect Account
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Connected Numbers */}
        <div className="space-y-6">
          <Card className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Connected Numbers
              </CardTitle>
              <CardDescription>
                Manage your WhatsApp Business accounts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {connectedNumbers.map((account, index) => (
                <div
                  key={account.number}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/5 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        account.status === 'active' ? 'bg-success' : 'bg-muted-foreground'
                      }`} />
                      <span className="font-medium text-sm">{account.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{account.number}</p>
                    <p className="text-xs text-muted-foreground">Last seen: {account.lastSeen}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="text-center space-y-4">
            <Button 
              onClick={onLogin}
              variant="outline"
              className="w-full"
            >
              Continue to Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <p className="text-xs text-muted-foreground">
              Secure connection powered by WhatsApp API
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
