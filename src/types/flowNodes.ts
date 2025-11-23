export type NodeId = string;

export type SupportedNodeType =
  | "trigger"
  | "send_message"
  | "template"
  | "quickreply"
  | "send_attachment_message"
  | "show_menu"
  | "wait_for_reply"
  | "route_by_keyword"
  | "order_received"
  | "connect_agent"
  | "validate_input"
  | "order_summary"
  | "order_tracking"
  | "end";

export interface TriggerData {
  label: string;
  type: "message_contains" | "always";
  config: { keywords?: string[] };
}

export interface SendMessageData {
  message: string;
}

export interface TemplateData {
  templateId?: string;
  templateName?: string;
}

export interface QuickReplyData {
  message: string;
  options: string[];
}

export interface SendAttachmentData {
  message?: string;
  fileUrl?: string;
  fileName?: string;
  fileType?: string;
}

export interface ShowMenuData {
  title: string;
  options: { id: string; label: string; value: string }[];
}

export interface WaitForReplyData {
  variableName: string;
  timeoutSeconds?: number;
  timeoutFallbackNodeId?: NodeId;
}

export interface RouteByKeywordData {
  routes: { keywords: string[]; next: NodeId }[];
  fallbackNext?: NodeId;
}

export interface ConnectAgentData {
  agentId?: string;
  agentName?: string;
  message?: string;
}

export interface OrderReceivedData {
  message: string;
  showPayNowButton?: boolean;
}

export interface EndData {
  reason?: string;
}

export interface ValidateInputData {
  variableName: string;
  validationType: "name" | "email" | "phone" | "address" | "cnic" | "number" | "date" | "length" | "pattern" | "order" | "custom";
  errorMessage?: string;
  retryNodeId?: NodeId;
  customValidation?: string;
  validationConfig?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    allowedChars?: string;
    minValue?: number;
    maxValue?: number;
    allowDecimals?: boolean;
    dateFormat?: string;
    allowPastDates?: boolean;
    allowFutureDates?: boolean;
    requireCountryCode?: boolean;
    countryCode?: string;
    blockedWords?: string[];
  };
}

export interface OrderSummaryData {
  message?: string;
  confirmKeywords?: string[];
  editKeywords?: string[];
  editNodeId?: NodeId;
}

export interface OrderTrackingData {
  message?: string;
  trackingVariable?: string;
  statusMessage?: string;
}

export interface ValidateOrderData {
  fallbackMessage?: string;
  fallbackNodeId?: NodeId;
}

export type FlowNodeData =
  | TriggerData
  | SendMessageData
  | TemplateData
  | QuickReplyData
  | SendAttachmentData
  | ShowMenuData
  | WaitForReplyData
  | RouteByKeywordData
  | OrderReceivedData
  | ConnectAgentData
  | ValidateInputData
  | OrderSummaryData
  | OrderTrackingData
  | EndData;

export interface FlowNodeDefinition {
  id: NodeId;
  type: SupportedNodeType;
  position: { x: number; y: number };
  data: FlowNodeData;
}

export interface FlowEdgeDefinition {
  id: string;
  source: NodeId;
  target: NodeId;
  type?: string;
  data?: Record<string, any>;
  sourceHandle?: string | null;
  targetHandle?: string | null;
}

export interface FlowDefinition {
  _id?: string;
  clientId: string;
  name: string;
  status?: string;
  flowtype?: "orderflow" | "support" | "general" | string;
  nodes: FlowNodeDefinition[];
  edges: FlowEdgeDefinition[];
  createdAt?: string;
  updatedAt?: string;
}
