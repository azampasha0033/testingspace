import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Settings as SettingsIcon, 
  Smartphone, 
  Shield, 
  User,
  LogOut,
  Edit,
  Phone
} from 'lucide-react';
import { authService } from '@/services/authService';
import { getCurrentClientId } from '@/utils/roleUtils';
import { useToast } from '@/hooks/use-toast';

interface ConnectedAccount {
  id: string;
  name: string;
  phone: string;
  status: 'active' | 'inactive';
  lastSeen: string;
}

const connectedAccounts: ConnectedAccount[] = [
  {
    id: '1',
    name: 'Business Main',
    phone: '+1 (555) 123-4567',
    status: 'active',
    lastSeen: '2 minutes ago'
  },
  {
    id: '2',
    name: 'Support Line',
    phone: '+1 (555) 987-6543',
    status: 'active',
    lastSeen: '1 hour ago'
  }
];

export const Settings = () => {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState(connectedAccounts);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  
  // Password change state
  const [oldPassword, setOldPassword] = useState('oldpassword');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);

  const handleDisconnect = (accountId: string) => {
    setSelectedAccount(accountId);
    setShowDisconnectModal(true);
  };

  const confirmDisconnect = () => {
    if (selectedAccount) {
      setAccounts(prev => prev.filter(acc => acc.id !== selectedAccount));
      setShowDisconnectModal(false);
      setSelectedAccount(null);
    }
  };

  // Real-time password match validation
  const handleConfirmPasswordChange = (value: string) => {
    setConfirmPassword(value);
    setPasswordsMatch(newPassword === value || value === '');
  };

  const handleNewPasswordChange = (value: string) => {
    setNewPassword(value);
    setPasswordsMatch(value === confirmPassword || confirmPassword === '');
  };

  const handlePasswordChange = async () => {
    // Validation
    if (!oldPassword || !newPassword || !confirmPassword) {
      toast({
        title: "Error",
        description: "Please fill in all password fields",
        variant: "destructive"
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Error",
        description: "New passwords do not match",
        variant: "destructive"
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: "Error",
        description: "New password must be at least 6 characters long",
        variant: "destructive"
      });
      return;
    }

    setIsChangingPassword(true);

    try {
      const clientId = getCurrentClientId();
      
      if (!clientId) {
        toast({
          title: "Error",
          description: "Unable to identify user. Please log in again.",
          variant: "destructive"
        });
        return;
      }

      const response = await authService.changePassword(clientId, oldPassword, newPassword);

      if (response.data.ok) {
        toast({
          title: "Success",
          description: response.data.message || "Password changed successfully"
        });
        
        // Clear the form
        setOldPassword('oldpassword');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast({
          title: "Error",
          description: response.data.error || "Failed to change password",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An error occurred while changing password",
        variant: "destructive"
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <SettingsIcon className="w-6 h-6" />
        <h1 className="text-3xl font-bold">Settings</h1>
      </div>


      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Security
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">New Password</Label>
            <Input 
              id="new-password" 
              type="password"
              value={newPassword}
              onChange={(e) => handleNewPasswordChange(e.target.value)}
              placeholder="Enter new password (min 6 characters)"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm New Password</Label>
            <Input 
              id="confirm-password" 
              type="password"
              value={confirmPassword}
              onChange={(e) => handleConfirmPasswordChange(e.target.value)}
              placeholder="Confirm new password"
              className={!passwordsMatch && confirmPassword ? 'border-destructive' : ''}
            />
            {!passwordsMatch && confirmPassword && (
              <p className="text-sm text-destructive">Passwords do not match</p>
            )}
          </div>
          
          <Button 
            onClick={handlePasswordChange}
            disabled={isChangingPassword || !passwordsMatch || !oldPassword || !newPassword || !confirmPassword}
          >
            {isChangingPassword ? 'Updating...' : 'Update Password'}
          </Button>
        </CardContent>
      </Card>

      {/* Disconnect Confirmation Modal */}
      {showDisconnectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <LogOut className="w-5 h-5" />
                Disconnect WhatsApp Account
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Are you sure you want to disconnect this WhatsApp account? This action cannot be undone and you'll need to scan the QR code again to reconnect.
              </p>
              
              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setShowDisconnectModal(false)}
                >
                  Cancel
                </Button>
                <Button 
                  variant="destructive"
                  onClick={confirmDisconnect}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Disconnect
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
