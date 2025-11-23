import { messageSendService } from '@/services/messageSendService';
import { templatesService } from '@/services/templatesService';
import { flowRestartService } from '@/services/flowRestartService';
import {
  NodeId,
  SupportedNodeType,
  FlowNodeDefinition,
  FlowEdgeDefinition,
  FlowDefinition,
  TriggerData,
  SendMessageData,
  ShowMenuData,
  WaitForReplyData,
  RouteByKeywordData,
  OrderReceivedData,
  ValidateInputData,
  OrderSummaryData,
  OrderTrackingData,
  EndData
} from '@/types/flowNodes';

export interface ExecutionContext {
  clientId: string;
  from: string;
  message: string;
  timestamp: number;
  variables: Map<string, any>;
  currentNodeId?: NodeId;
}

export interface PendingReply {
  clientId: string;
  from: string;
  nodeId: NodeId;
  variableName: string;
  timeoutAt?: number;
  timeoutFallbackNodeId?: NodeId;
}

class FlowExecutionService {
  private activeFlows: FlowDefinition[] = [];
  private pendingReplies: Map<string, PendingReply> = new Map(); // userId -> PendingReply
  private userVariables: Map<string, Map<string, any>> = new Map(); // userId -> variables
  private endedFlows: Set<string> = new Set(); // Track users whose flows have ended
  private userLastMenuNode: Map<string, NodeId> = new Map(); // Track last menu node for fallback

  async loadActiveFlows(clientId: string) {
    try {
      // Load flows from flowService - keeping existing logic
      const { flowService } = await import('@/services/flowService');
      const flows = await flowService.getFlows();
      
      // Convert to new format
      this.activeFlows = flows.map(flow => ({
        ...flow,
        nodes: flow.nodes.map(node => ({
          id: node.id,
          type: this.mapLegacyNodeType(node.type),
          position: node.position,
          data: this.mapLegacyNodeData(node.type, node.data)
        })),
        edges: flow.edges
      }));
      
      //console.log(`Loaded ${this.activeFlows.length} flows for execution`);
    } catch (error) {
      console.error('Error loading flows:', error);
    }
  }

  private mapLegacyNodeType(legacyType: string): SupportedNodeType {
    switch (legacyType) {
      case 'trigger': return 'trigger';
      case 'action': return 'send_message';
      case 'template': return 'send_message';
      case 'condition': return 'route_by_keyword';
      default: return 'send_message';
    }
  }

  private mapLegacyNodeData(legacyType: string, legacyData: any): any {
    switch (legacyType) {
      case 'trigger':
        return {
          label: legacyData.label || 'Trigger',
          type: legacyData.type === 'message_contains' ? 'message_contains' : 'always',
          config: { keywords: legacyData.config?.keywords || [] }
        } as TriggerData;
        
      case 'action':
        return {
          message: legacyData.config?.message || '',
          templateId: legacyData.config?.templateId,
          templateName: legacyData.config?.templateName
        } as SendMessageData;
        
      case 'template':
        return {
          message: '',
          templateId: legacyData.config?.templateId,
          templateName: legacyData.config?.templateName
        } as SendMessageData;
        
      default:
        return legacyData;
    }
  }

  async processMessage(context: ExecutionContext) {
    //console.log('Processing message for flow execution:', context);

    // Check if user has pending reply
    const pendingReply = this.pendingReplies.get(context.from);
    if (pendingReply) {
      await this.handlePendingReply(context, pendingReply);
      return;
    }

    // Check if user's flow has ended and if message should restart flow
    if (this.endedFlows.has(context.from)) {
      if (flowRestartService.shouldRestartFlow(context.message)) {
        //console.log(`Restarting flow for user ${context.from} due to restart trigger: "${context.message}"`);
        this.endedFlows.delete(context.from);
        // Clear any existing user state for fresh start
        this.userVariables.delete(context.from);
        this.userLastMenuNode.delete(context.from);
      } else {
        //console.log(`Flow ended for user ${context.from}, ignoring message: "${context.message}"`);
        return;
      }
    }

    // Get or create user variables
    if (!this.userVariables.has(context.from)) {
      this.userVariables.set(context.from, new Map());
    }
    context.variables = this.userVariables.get(context.from)!;

    // Find matching trigger nodes
    for (const flow of this.activeFlows) {
      const triggerNodes = flow.nodes.filter(node => node.type === 'trigger');
      
      for (const trigger of triggerNodes) {
        if (await this.evaluateTrigger(trigger, context)) {
          //console.log(`Trigger ${trigger.id} matched, starting flow execution`);
          context.currentNodeId = trigger.id;
          await this.executeFlow(flow, context);
          return;
        }
      }
    }
  }

  private async handlePendingReply(context: ExecutionContext, pendingReply: PendingReply) {
    //console.log(`Handling pending reply for node ${pendingReply.nodeId}`);
    
    // Store the reply in variables
    if (!this.userVariables.has(context.from)) {
      this.userVariables.set(context.from, new Map());
    }
    const variables = this.userVariables.get(context.from)!;
    variables.set(pendingReply.variableName, context.message);
    context.variables = variables;

    // Remove pending reply
    this.pendingReplies.delete(context.from);

    // Find the flow and continue execution
    const flow = this.activeFlows.find(f => 
      f.nodes.some(n => n.id === pendingReply.nodeId)
    );
    
    if (flow) {
      context.currentNodeId = pendingReply.nodeId;
      await this.executeFlow(flow, context);
    }
  }

  private async evaluateTrigger(trigger: FlowNodeDefinition, context: ExecutionContext): Promise<boolean> {
    const data = trigger.data as TriggerData;
    
    switch (data.type) {
      case 'always':
        return true;
        
      case 'message_contains':
        if (data.config.keywords && data.config.keywords.length > 0) {
          const message = context.message.toLowerCase();
          return data.config.keywords.some(keyword => 
            message.includes(keyword.toLowerCase())
          );
        }
        return false;
        
      default:
        return false;
    }
  }

  private async executeFlow(flow: FlowDefinition, context: ExecutionContext) {
    let currentNodeId = context.currentNodeId;
    let maxIterations = 50; // Prevent infinite loops
    
    while (currentNodeId && maxIterations > 0) {
      maxIterations--;
      
      const currentNode = flow.nodes.find(n => n.id === currentNodeId);
      if (!currentNode) {
        console.error(`Node ${currentNodeId} not found in flow`);
        break;
      }

      //console.log(`Executing node: ${currentNodeId} (${currentNode.type})`);
      
      const nextNodeId = await this.executeNode(currentNode, flow, context);
      currentNodeId = nextNodeId;
      
      // If we're waiting for a reply, stop execution
      if (this.pendingReplies.has(context.from)) {
        break;
      }
    }
    
    if (maxIterations === 0) {
      console.error('Flow execution stopped: maximum iterations reached');
    }
  }

  private async executeNode(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    switch (node.type) {
      case 'trigger':
        return this.getNextNode(flow, node.id);
        
      case 'send_message':
        return await this.executeSendMessage(node, flow, context);
        
      case 'template':
        return await this.executeTemplate(node, flow, context);
        
      case 'quickreply':
        return await this.executeQuickReply(node, flow, context);
        
      case 'send_attachment_message':
        return await this.executeSendAttachment(node, flow, context);
        
      case 'show_menu':
        return await this.executeShowMenu(node, flow, context);
        
      case 'wait_for_reply':
        return await this.executeWaitForReply(node, flow, context);
        
      case 'route_by_keyword':
        return await this.executeRouteByKeyword(node, flow, context);
        
      case 'order_received':
        return await this.executeOrderReceived(node, flow, context);
        
      case 'validate_input':
        return await this.executeValidateInput(node, flow, context);
        
      case 'order_summary':
        return await this.executeOrderSummary(node, flow, context);
        
      case 'order_tracking':
        return await this.executeOrderTracking(node, flow, context);
        
      case 'end':
        return await this.executeEnd(node, context);
        
      default:
        //console.log(`Unknown node type: ${node.type}`);
        return this.getNextNode(flow, node.id);
    }
  }

  private async executeSendMessage(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as SendMessageData;
    
    try {
      let messageToSend = data.message;
      
      // Replace variables in message
      messageToSend = this.replaceVariables(messageToSend, context.variables);
      
      // Check if this looks like a menu message and store it as last menu
      if (messageToSend.includes('1') && messageToSend.includes('2') && (messageToSend.includes('3') || messageToSend.includes('4'))) {
        this.userLastMenuNode.set(context.from, node.id);
        //console.log(`Stored menu node ${node.id} as last menu for user ${context.from}`);
      }
      
      //console.log(`Sending message: ${messageToSend}`);
      
      await messageSendService.sendTextMessage(
        context.clientId,
        context.from,
        messageToSend
      );
      
      //console.log('Message sent successfully');
    } catch (error) {
      console.error('Error sending message:', error);
    }
    
    return this.getNextNode(flow, node.id);
  }

  private async executeTemplate(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as any;
    
    try {
      let messageToSend = '';
      
      // If templateId is provided, use template content
      if (data.templateId) {
        const templates = await templatesService.getTemplates();
        const template = templates.find(t => t._id === data.templateId);
        if (template) {
          messageToSend = template.body;
        }
      }
      
      // Replace variables in message
      messageToSend = this.replaceVariables(messageToSend, context.variables);
      
      //console.log(`Sending template message: ${messageToSend}`);
      
      await messageSendService.sendTextMessage(
        context.clientId,
        context.from,
        messageToSend
      );
      
      //console.log('Template message sent successfully');
    } catch (error) {
      console.error('Error sending template message:', error);
    }
    
    return this.getNextNode(flow, node.id);
  }

  private async executeQuickReply(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as any;
    
    try {
      let messageToSend = data.message;
      
      // Replace variables in message
      messageToSend = this.replaceVariables(messageToSend, context.variables);
      
      //console.log(`Sending quick reply message: ${messageToSend}`);
      
      await messageSendService.sendTextMessage(
        context.clientId,
        context.from,
        messageToSend
      );
      
      // Send quick reply options if provided
      if (data.options && data.options.length > 0) {
        const quickReplyMessage = `Options: ${data.options.join(', ')}`;
        await messageSendService.sendTextMessage(
          context.clientId,
          context.from,
          quickReplyMessage
        );
      }
      
      //console.log('Quick reply sent successfully');
    } catch (error) {
      console.error('Error sending quick reply:', error);
    }
    
    return this.getNextNode(flow, node.id);
  }

  private async executeSendAttachment(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as any;
    
    try {
      // Send optional message first
      if (data.message) {
        let messageToSend = this.replaceVariables(data.message, context.variables);
        
        await messageSendService.sendTextMessage(
          context.clientId,
          context.from,
          messageToSend
        );
      }
      
      // Send attachment if fileUrl is provided
      if (data.fileUrl) {
        //console.log(`Sending attachment: ${data.fileName}`);
        // Here you would implement sending the actual attachment
        // This would depend on your messaging service's API
        // For now, we'll send a text notification
        const attachmentMessage = `📎 Attachment: ${data.fileName || 'File'}`;
        await messageSendService.sendTextMessage(
          context.clientId,
          context.from,
          attachmentMessage
        );
      }
      
      //console.log('Attachment message sent successfully');
    } catch (error) {
      console.error('Error sending attachment:', error);
    }
    
    return this.getNextNode(flow, node.id);
  }

  private async executeShowMenu(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as ShowMenuData;
    
    try {
      let menuMessage = data.title + '\n\n';
      data.options.forEach((option, index) => {
        menuMessage += `${index + 1}. ${option.label}\n`;
      });
      
      //console.log(`Showing menu: ${menuMessage}`);
      
      await messageSendService.sendTextMessage(
        context.clientId,
        context.from,
        menuMessage
      );
      
      //console.log('Menu sent successfully');
    } catch (error) {
      console.error('Error sending menu:', error);
    }
    
    return this.getNextNode(flow, node.id);
  }

  private async executeWaitForReply(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as WaitForReplyData;
    
    //console.log(`Waiting for reply, variable: ${data.variableName}`);
    
    // Set up pending reply
    const pendingReply: PendingReply = {
      clientId: context.clientId,
      from: context.from,
      nodeId: node.id,
      variableName: data.variableName
    };
    
    if (data.timeoutSeconds) {
      pendingReply.timeoutAt = Date.now() + (data.timeoutSeconds * 1000);
      pendingReply.timeoutFallbackNodeId = data.timeoutFallbackNodeId;
    }
    
    this.pendingReplies.set(context.from, pendingReply);
    
    // Return the next node but execution will pause
    return this.getNextNode(flow, node.id);
  }

  private async executeRouteByKeyword(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as RouteByKeywordData;
    const message = context.message.toLowerCase();
    
    // Check each route
    for (const route of data.routes) {
      for (const keyword of route.keywords) {
        if (message.includes(keyword.toLowerCase())) {
          //console.log(`Routing to ${route.next} based on keyword: ${keyword}`);
          return route.next;
        }
      }
    }
    
    // If no keywords matched, send fallback message and return to last menu or restart
    //console.log(`No keywords matched for message: "${context.message}"`);
    
    // Send a helpful fallback message
    const fallbackMessage = `🤔 I didn't understand that. Please try again!\n\nType 1, 2, 3, 4 or the option name.`;
    
    try {
      await messageSendService.sendTextMessage(
        context.clientId,
        context.from,
        fallbackMessage
      );
    } catch (error) {
      console.error('Error sending fallback message:', error);
    }

    // Try to find the last menu node to repeat it
    const lastMenuNodeId = this.userLastMenuNode.get(context.from);
    if (lastMenuNodeId) {
      //console.log(`Returning to last menu node: ${lastMenuNodeId}`);
      return lastMenuNodeId;
    }
    
    // Use fallback route if specified
    if (data.fallbackNext) {
      //console.log(`Using fallback route: ${data.fallbackNext}`);
      return data.fallbackNext;
    }
    
    // If no fallback, find the first trigger node to restart flow
    const triggerNode = flow.nodes.find(n => n.type === 'trigger');
    if (triggerNode) {
      //console.log(`Restarting from trigger node: ${triggerNode.id}`);
      return triggerNode.id;
    }
    
    // Last resort: continue to next node
    return this.getNextNode(flow, node.id);
  }

  private async executeOrderReceived(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as OrderReceivedData;
    
    try {
      let responseMessage = data.message || 'Thank you for your order! We will process it shortly.';
      
      // Replace variables in message
      responseMessage = this.replaceVariables(responseMessage, context.variables);
      
      console.log(`Sending order confirmation: ${responseMessage}`);
      
      await messageSendService.sendTextMessage(
        context.clientId,
        context.from,
        responseMessage
      );
      
      // If Pay Now button is enabled, send a follow-up message
      if (data.showPayNowButton) {
        const payNowMessage = 'Click the button below to complete your payment.';
        await messageSendService.sendTextMessage(
          context.clientId,
          context.from,
          payNowMessage
        );
      }
      
      console.log('Order confirmation sent successfully');
    } catch (error) {
      console.error('Error sending order confirmation:', error);
    }
    
    return this.getNextNode(flow, node.id);
  }

  private async executeEnd(node: FlowNodeDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as EndData;
    
    //console.log(`Flow ended for user ${context.from}. Reason: ${data.reason || 'No reason provided'}`);
    
    // Mark flow as ended for this user
    this.endedFlows.add(context.from);
    
    // Clean up pending replies but keep variables for potential restart
    this.pendingReplies.delete(context.from);
    
    return null; // End execution
  }

  private async executeValidateInput(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as ValidateInputData;
    const variableValue = context.variables.get(data.variableName);
    
    let isValid = false;
    
    switch (data.validationType) {
      case 'name':
        // Name: 2-50 chars, alphabets and spaces only, no special chars/numbers
        if (variableValue && typeof variableValue === 'string') {
          const trimmed = variableValue.trim();
          const config = data.validationConfig || {};
          const minLength = config.minLength || 2;
          const maxLength = config.maxLength || 50;
          const nameRegex = /^[a-zA-Z\s]+$/;
          isValid = trimmed.length >= minLength && 
                   trimmed.length <= maxLength && 
                   nameRegex.test(trimmed);
        }
        break;
        
      case 'email':
        // Email: valid format, max 100 chars, valid domain extension
        if (variableValue && typeof variableValue === 'string') {
          const trimmed = variableValue.trim();
          const config = data.validationConfig || {};
          const maxLength = config.maxLength || 100;
          const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
          isValid = trimmed.length <= maxLength && emailRegex.test(trimmed);
        }
        break;
        
      case 'phone':
        // Phone: 10-15 digits, numeric only, optional country code prefix (+)
        if (variableValue && typeof variableValue === 'string') {
          const trimmed = variableValue.trim();
          const config = data.validationConfig || {};
          const minLength = config.minLength || 10;
          const maxLength = config.maxLength || 15;
          const phoneRegex = /^\+?\d+$/;
          const digitsOnly = trimmed.replace(/\D/g, '');
          isValid = phoneRegex.test(trimmed) && 
                   digitsOnly.length >= minLength && 
                   digitsOnly.length <= maxLength;
        }
        break;
        
      case 'address':
        if (variableValue && typeof variableValue === 'string') {
          const trimmed = variableValue.trim();
          const config = data.validationConfig || {};
          const minLength = config.minLength || 5;
          const maxLength = config.maxLength || 200;
          isValid = trimmed.length >= minLength && trimmed.length <= maxLength && /[a-zA-Z0-9]/.test(trimmed);
        }
        break;
      case 'cnic':
        const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
        const cnicNoHyphen = /^\d{13}$/;
        isValid = cnicRegex.test(String(variableValue)) || cnicNoHyphen.test(String(variableValue));
        break;
      case 'number':
        const numValue = parseFloat(String(variableValue));
        const { minValue, maxValue, allowDecimals } = data.validationConfig || {};
        isValid = !isNaN(numValue);
        if (isValid && !allowDecimals && String(variableValue).includes('.')) isValid = false;
        if (isValid && minValue !== undefined && numValue < minValue) isValid = false;
        if (isValid && maxValue !== undefined && numValue > maxValue) isValid = false;
        break;
      case 'date':
        const { dateFormat = 'DD/MM/YYYY' } = data.validationConfig || {};
        let dateRegex = /^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
        if (dateFormat === 'MM/DD/YYYY') dateRegex = /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/;
        if (dateFormat === 'YYYY-MM-DD') dateRegex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
        isValid = dateRegex.test(String(variableValue));
        break;
        
      case 'length':
        // Generic length validation
        if (variableValue && typeof variableValue === 'string') {
          const trimmed = variableValue.trim();
          const config = data.validationConfig || {};
          const minLength = config.minLength || 0;
          const maxLength = config.maxLength || Infinity;
          isValid = trimmed.length >= minLength && trimmed.length <= maxLength;
        }
        break;
        
      case 'pattern':
        // Custom pattern validation
        if (variableValue && typeof variableValue === 'string' && data.validationConfig?.pattern) {
          const regex = new RegExp(data.validationConfig.pattern);
          isValid = regex.test(variableValue);
        }
        break;
        
      case 'custom':
        // Custom validation (can be extended)
        isValid = !!variableValue;
        break;
        
      default:
        isValid = !!variableValue;
    }
    
    if (!isValid) {
      // Send error message
      const errorMessage = data.errorMessage || `Invalid ${data.validationType}. Please try again.`;
      
      try {
        await messageSendService.sendTextMessage(
          context.clientId,
          context.from,
          errorMessage
        );
      } catch (error) {
        console.error('Error sending validation error message:', error);
      }
      
      // Find edge with id="invalid" or use retryNodeId
      const invalidEdge = flow.edges.find(e => e.source === node.id && e.sourceHandle === 'invalid');
      if (invalidEdge) {
        return invalidEdge.target;
      }
      
      if (data.retryNodeId) {
        return data.retryNodeId;
      }
    }
    
    // Validation passed, continue to next node
    const validEdge = flow.edges.find(e => e.source === node.id && (e.sourceHandle === 'valid' || !e.sourceHandle));
    return validEdge ? validEdge.target : this.getNextNode(flow, node.id);
  }

  private async executeOrderSummary(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as any;
    
    try {
      // Build order summary from variables
      let summaryMessage = data.message || '📋 Order Summary:\n\n';
      
      // Add collected information
      const name = context.variables.get('customer_name');
      const email = context.variables.get('customer_email');
      const phone = context.variables.get('customer_phone');
      const address = context.variables.get('delivery_address');
      const products = context.variables.get('selected_products');
      const instructions = context.variables.get('special_instructions');
      
      if (products) summaryMessage += `📦 Items: ${products}\n`;
      if (name) summaryMessage += `👤 Name: ${name}\n`;
      if (email) summaryMessage += `📧 Email: ${email}\n`;
      if (phone) summaryMessage += `📱 Phone: ${phone}\n`;
      if (address) summaryMessage += `📍 Address: ${address}\n`;
      if (instructions && instructions !== 'none') summaryMessage += `💬 Instructions: ${instructions}\n`;
      
      summaryMessage += '\n✅ Type "confirm" to place order\n📝 Type "edit" to make changes';
      
      await messageSendService.sendTextMessage(
        context.clientId,
        context.from,
        summaryMessage
      );
      
      //console.log('Order summary sent successfully');
    } catch (error) {
      console.error('Error sending order summary:', error);
    }
    
    return this.getNextNode(flow, node.id);
  }

  private async executeOrderTracking(node: FlowNodeDefinition, flow: FlowDefinition, context: ExecutionContext): Promise<NodeId | null> {
    const data = node.data as any;
    
    try {
      // Generate tracking ID (in real implementation, this would come from order system)
      const trackingId = `ORD-${Date.now().toString(36).toUpperCase()}`;
      context.variables.set(data.trackingVariable || 'tracking_id', trackingId);
      
      let trackingMessage = data.message || '📦 Order Tracking Information:\n\n';
      trackingMessage += `Tracking ID: ${trackingId}\n\n`;
      trackingMessage += data.statusMessage || 'Your order has been confirmed and is being processed.\n\nYou will receive updates on this number as your order progresses.';
      
      await messageSendService.sendTextMessage(
        context.clientId,
        context.from,
        trackingMessage
      );
      
      //console.log('Order tracking sent successfully');
    } catch (error) {
      console.error('Error sending order tracking:', error);
    }
    
    return this.getNextNode(flow, node.id);
  }

  private getNextNode(flow: FlowDefinition, currentNodeId: NodeId): NodeId | null {
    const edge = flow.edges.find(e => e.source === currentNodeId);
    return edge ? edge.target : null;
  }

  private replaceVariables(message: string, variables: Map<string, any>): string {
    let result = message;
    variables.forEach((value, key) => {
      const placeholder = `{{${key}}}`;
      result = result.replace(new RegExp(placeholder, 'g'), String(value));
    });
    return result;
  }

  // Public methods for external use
  async handleIncomingMessage(clientId: string, from: string, message: string) {
    const context: ExecutionContext = {
      clientId,
      from,
      message,
      timestamp: Date.now(),
      variables: new Map()
    };

    // Load active flows if not loaded
    if (this.activeFlows.length === 0) {
      await this.loadActiveFlows(clientId);
    }

    await this.processMessage(context);
  }

  getUserVariables(userId: string): Map<string, any> | undefined {
    return this.userVariables.get(userId);
  }

  clearUserState(userId: string) {
    this.pendingReplies.delete(userId);
    this.userVariables.delete(userId);
    this.endedFlows.delete(userId);
  }

  getPendingReply(userId: string): PendingReply | undefined {
    return this.pendingReplies.get(userId);
  }

  // New method to check if user's flow has ended
  hasFlowEnded(userId: string): boolean {
    return this.endedFlows.has(userId);
  }

  // Method to manually restart flow for a user
  restartFlowForUser(userId: string) {
    this.endedFlows.delete(userId);
    this.userVariables.delete(userId);
    this.pendingReplies.delete(userId);
    //console.log(`Flow manually restarted for user: ${userId}`);
  }

  // New method to manually clear user's last menu node
  clearUserMenuState(userId: string) {
    this.userLastMenuNode.delete(userId);
  }
}

export const flowExecutionService = new FlowExecutionService();
