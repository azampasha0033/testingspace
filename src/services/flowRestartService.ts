
interface RestartTrigger {
  keywords: string[];
  exactMatch?: boolean;
}

class FlowRestartService {
  private defaultRestartTriggers: RestartTrigger[] = [
    { keywords: ['hi', 'hello', 'hey', 'start', 'restart', 'begin'], exactMatch: false },
    { keywords: ['help', 'menu', 'options'], exactMatch: false }
  ];

  shouldRestartFlow(message: string, customTriggers?: RestartTrigger[]): boolean {
    const triggers = customTriggers || this.defaultRestartTriggers;
    const normalizedMessage = message.toLowerCase().trim();

    return triggers.some(trigger => {
      return trigger.keywords.some(keyword => {
        if (trigger.exactMatch) {
          return normalizedMessage === keyword.toLowerCase();
        } else {
          return normalizedMessage.includes(keyword.toLowerCase());
        }
      });
    });
  }

  addRestartTrigger(keywords: string[], exactMatch: boolean = false) {
    this.defaultRestartTriggers.push({ keywords, exactMatch });
  }

  clearRestartTriggers() {
    this.defaultRestartTriggers = [];
  }

  getRestartTriggers(): RestartTrigger[] {
    return [...this.defaultRestartTriggers];
  }
}

export const flowRestartService = new FlowRestartService();
