import { messageSendService } from '@/services/messageSendService';
import { flowService, Flow, FlowNode } from '@/services/flowService';
import { templatesService } from '@/services/templatesService';
import { flowExecutionService } from '@/services/flowExecutionService';

export interface TriggerConfig {
  keywords?: string[];
  exactMatch?: boolean;
}

export interface ActionConfig {
  message?: string;
  mediaUrl?: string;
  delay?: number;
}

export interface TemplateConfig {
  templateId?: string;
  templateName?: string;
  keywords?: string[];
}

export interface AutomationContext {
  clientId: string;
  from: string;
  message: string;
  timestamp: number;
}

class AutomationService {
  private activeFlows: Flow[] = [];
  private userStates: Map<string, string> = new Map(); // userId -> currentNodeId

  async loadActiveFlows(clientId: string) {
    try {
      this.activeFlows = await flowService.getFlows();
      
      
      // Also load flows into the new execution service
      await flowExecutionService.loadActiveFlows(clientId);
    } catch (error) {
      console.error('Error loading flows:', error);
    }
  }

  async processMessage(context: AutomationContext) {
    

    // Use new flow execution service for processing
    await flowExecutionService.handleIncomingMessage(
      context.clientId,
      context.from,
      context.message
    );

    // Keep legacy processing for backward compatibility
    const currentNodeId = this.userStates.get(context.from);
    
    for (const flow of this.activeFlows) {
      await this.executeFlow(flow, context, currentNodeId);
    }
  }

  private async executeFlow(flow: Flow, context: AutomationContext, currentNodeId?: string) {
    //console.log(`Executing flow: ${flow.name}`);

    let matchedNodes: FlowNode[] = [];

    // If user has a current state, check for valid transitions
    if (currentNodeId) {
      const currentNode = flow.nodes.find(node => node.id === currentNodeId);
      if (currentNode) {
        const nextNodes = this.getConnectedNodes(flow, currentNodeId);
        matchedNodes = nextNodes.filter(node => this.evaluateNodeCondition(node, context));
      }
    }

    // If no state-based matches, check trigger nodes
    if (matchedNodes.length === 0) {
      const triggerNodes = flow.nodes.filter(node => node.type === 'trigger');
      matchedNodes = triggerNodes.filter(trigger => this.evaluateTrigger(trigger, context));
    }

    // Process matched nodes
    for (const node of matchedNodes) {
      //console.log(`Node ${node.id} matched, executing connected actions...`);
      await this.executeNode(node, context);
      
      // Update user state
      this.userStates.set(context.from, node.id);
      
      // Execute connected nodes
      await this.executeConnectedNodes(flow, node.id, context);
    }
  }

  private getConnectedNodes(flow: Flow, nodeId: string): FlowNode[] {
    const connectedEdges = flow.edges.filter(edge => edge.source === nodeId);
    const connectedNodes: FlowNode[] = [];

    connectedEdges.forEach(edge => {
      const targetNode = flow.nodes.find(node => node.id === edge.target);
      if (targetNode) {
        connectedNodes.push(targetNode);
      }
    });

    return connectedNodes;
  }

  private evaluateNodeCondition(node: FlowNode, context: AutomationContext): boolean {
    switch (node.type) {
      case 'condition':
        return this.evaluateCondition(node, context);
      case 'template':
        return this.evaluateTemplateKeywords(node, context);
      default:
        return true;
    }
  }

  private evaluateCondition(condition: FlowNode, context: AutomationContext): boolean {
    const config = condition.data.config as { keywords?: string[] };
    
    if (config.keywords && config.keywords.length > 0) {
      const message = context.message.toLowerCase();
      return config.keywords.some(keyword => 
        message.includes(keyword.toLowerCase())
      );
    }
    
    return false;
  }

  private evaluateTemplateKeywords(templateNode: FlowNode, context: AutomationContext): boolean {
    const config = templateNode.data.config as TemplateConfig;
    
    if (config.keywords && config.keywords.length > 0) {
      const message = context.message.toLowerCase();
      return config.keywords.some(keyword => 
        message.includes(keyword.toLowerCase())
      );
    }
    
    return true; // If no keywords, template can be triggered by any message
  }

  private async evaluateTrigger(trigger: FlowNode, context: AutomationContext): Promise<boolean> {
    const config = trigger.data.config as TriggerConfig;
    
    switch (trigger.data.type) {
      case 'message_received':
        return true; // Any message triggers this
        
      case 'message_contains':
        if (config.keywords && config.keywords.length > 0) {
          const message = context.message.toLowerCase();
          return config.keywords.some(keyword => 
            config.exactMatch 
              ? message === keyword.toLowerCase()
              : message.includes(keyword.toLowerCase())
          );
        }
        return false;

      default:
        return false;
    }
  }

  private async executeConnectedNodes(flow: Flow, nodeId: string, context: AutomationContext) {
    const connectedNodes = this.getConnectedNodes(flow, nodeId);
    
    for (const node of connectedNodes) {
      if (this.evaluateNodeCondition(node, context)) {
        await this.executeNode(node, context);
        
        // Update user state and continue chain
        this.userStates.set(context.from, node.id);
        await this.executeConnectedNodes(flow, node.id, context);
      }
    }
  }

  private async executeNode(node: FlowNode, context: AutomationContext) {
    //console.log(`Executing node: ${node.id} (${node.type})`);

    switch (node.type) {
      case 'action':
        await this.executeAction(node, context);
        break;
        
      case 'template':
        await this.executeTemplate(node, context);
        break;
        
      case 'condition':
        // Conditions are evaluated, not executed
        break;
    }
  }

  private async executeAction(actionNode: FlowNode, context: AutomationContext) {
    const config = actionNode.data.config as ActionConfig;
    
    switch (actionNode.data.type) {
      case 'send_message':
        if (config.message) {
          try {
            //console.log(`Sending automated message: ${config.message}`);
            
            await messageSendService.sendTextMessage(
              context.clientId,
              context.from,
              config.message
            );
            
            //console.log('Automated message sent successfully');
          } catch (error) {
            console.error('Error sending automated message:', error);
          }
        }
        break;
        
      case 'send_media':
        if (config.mediaUrl) {
          try {
            await messageSendService.sendMediaMessage(
              context.clientId,
              context.from,
              'image',
              config.mediaUrl,
              config.message
            );
          } catch (error) {
            console.error('Error sending automated media:', error);
          }
        }
        break;
        
      default:
        //console.log(`Unknown action type: ${actionNode.data.type}`);
    }
  }

  private async executeTemplate(templateNode: FlowNode, context: AutomationContext) {
    const config = templateNode.data.config as TemplateConfig;
    
    if (config.templateId) {
      try {
        // Fetch the template content
        const templates = await templatesService.getTemplates();
        const template = templates.find(t => t._id === config.templateId);
        
        if (template) {
          //console.log(`Sending template message: ${template.name}`);
          
          await messageSendService.sendTextMessage(
            context.clientId,
            context.from,
            template.body
          );
          
          //console.log('Template message sent successfully');
        } else {
          console.error(`Template not found: ${config.templateId}`);
        }
      } catch (error) {
        console.error('Error sending template message:', error);
      }
    }
  }

  // Method to be called when a new message is received
  async handleIncomingMessage(clientId: string, from: string, message: string) {
    const context: AutomationContext = {
      clientId,
      from,
      message,
      timestamp: Date.now()
    };

    // Load active flows if not loaded
    if (this.activeFlows.length === 0) {
      await this.loadActiveFlows(clientId);
    }

    await this.processMessage(context);
  }

  // Method to reset user state (useful for testing or manual reset)
  resetUserState(userId: string) {
    this.userStates.delete(userId);
    flowExecutionService.clearUserState(userId);
  }

  // Method to get user's current state
  getUserState(userId: string): string | undefined {
    return this.userStates.get(userId);
  }

  // Get user variables from new execution service
  getUserVariables(userId: string): Map<string, any> | undefined {
    return flowExecutionService.getUserVariables(userId);
  }

  // Check if user has pending reply
  hasPendingReply(userId: string): boolean {
    return flowExecutionService.getPendingReply(userId) !== undefined;
  }
}

export const automationService = new AutomationService();
