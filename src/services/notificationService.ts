class NotificationService {
  private hasPermission = false;
  private notificationSound: HTMLAudioElement | null = null;

  constructor() {
    this.initializeSound();
    this.requestPermission();
  }

  private initializeSound() {
    // Create notification sound
    this.notificationSound = new Audio();
    // Using a simple notification sound data URL (short beep)
    this.notificationSound.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+DyvmkcBjuQ1/LNeSsFJHfH8N2QQAoUXrTp66hVFApGn+Dyv';
    this.notificationSound.volume = 0.5;
    this.notificationSound.preload = 'auto';
  }

  async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      this.hasPermission = true;
      return true;
    }

    if (Notification.permission === 'denied') {
      console.warn('Notifications are blocked by user');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      this.hasPermission = permission === 'granted';
      
      if (!this.hasPermission) {
        console.warn('User denied notification permission');
      }
      
      return this.hasPermission;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  private playNotificationSound() {
    try {
      if (this.notificationSound) {
        // Reset audio to beginning and play
        this.notificationSound.currentTime = 0;
        const playPromise = this.notificationSound.play();
        
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.warn('Could not play notification sound:', error);
          });
        }
      }
    } catch (error) {
      console.warn('Error playing notification sound:', error);
    }
  }

  showNewMessageNotification(
    senderName: string, 
    messageBody: string, 
    chatId: string,
    onNotificationClick?: (chatId: string) => void
  ) {
    // Always play sound regardless of notification permission
    this.playNotificationSound();

    // Show visual notification if permission granted
    if (!this.hasPermission || !('Notification' in window)) {
      return;
    }

    // Don't show notification if the page is currently visible/focused
    if (document.visibilityState === 'visible' && document.hasFocus()) {
      return;
    }

    try {
      const notification = new Notification(`New message from ${senderName}`, {
        body: messageBody.length > 50 ? `${messageBody.substring(0, 50)}...` : messageBody,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: `chat-${chatId}`, // Prevents duplicate notifications for same chat
        requireInteraction: false,
        silent: false // Let the notification make sound too
      });

      notification.onclick = () => {
        // Focus the window
        window.focus();
        
        // Close the notification
        notification.close();
        
        // Call the callback if provided
        if (onNotificationClick) {
          onNotificationClick(chatId);
        }
      };

      // Auto-close after 5 seconds
      setTimeout(() => {
        notification.close();
      }, 5000);

    } catch (error) {
      console.error('Error showing notification:', error);
    }
  }

  // Method to test notifications
  testNotification(senderName: string = 'Test Contact', messageBody: string = 'This is a test notification with sound!', chatId: string = 'test-chat') {
    this.showNewMessageNotification(
      senderName, 
      messageBody, 
      chatId
    );
  }
}

// Create and export a singleton instance
export const notificationService = new NotificationService();