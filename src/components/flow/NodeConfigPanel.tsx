import React, { useState, useEffect } from "react";
import { X, Plus, Trash2, Settings, Copy } from "lucide-react";
import { ValidationTestingPanel } from './ValidationTestingPanel';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Template } from "@/services/templatesService";
import { NodeConfigData, FlowNode } from "@/types/flow";
import { API_CONFIG } from "@/config/api";
import { getClientIdByRole } from "@/utils/roleUtils";
import { toast } from "@/hooks/use-toast";

interface Agent {
  _id: string;
  clientId: string;
  name: string;
  email: string;
  status: "active" | "inactive" | "delete";
}

interface NodeConfigPanelProps {
  node: FlowNode;
  templates: Template[];
  nodes?: FlowNode[];
  onUpdateNode: (nodeId: string, newData: NodeConfigData) => void;
  onDeleteNode: (nodeId: string) => void;
  onDuplicateNode?: (nodeId: string) => void;
  onClose: () => void;
}

export const NodeConfigPanel: React.FC<NodeConfigPanelProps> = ({
  node,
  templates,
  nodes = [],
  onUpdateNode,
  onDeleteNode,
  onDuplicateNode,
  onClose,
}) => {
  const getNodeConfig = () => node.data || {};

  // Helper functions for safe type checking
  const isStringArray = (value: unknown): value is string[] => {
    return Array.isArray(value) && value.every((item) => typeof item === "string");
  };

  const isRouteArray = (value: unknown): value is { keywords: string[]; next: string }[] => {
    return (
      Array.isArray(value) &&
      value.every(
        (item) =>
          typeof item === "object" &&
          item !== null &&
          "keywords" in item &&
          "next" in item &&
          isStringArray(item.keywords) &&
          typeof item.next === "string",
      )
    );
  };
  
  const isValidationConfig = (value: unknown): value is { 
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
  } => {
    if (typeof value !== "object" || value === null) return false;
    const obj = value as Record<string, unknown>;
    return (
      (obj.minLength === undefined || typeof obj.minLength === "number") &&
      (obj.maxLength === undefined || typeof obj.maxLength === "number") &&
      (obj.pattern === undefined || typeof obj.pattern === "string") &&
      (obj.allowedChars === undefined || typeof obj.allowedChars === "string") &&
      (obj.minValue === undefined || typeof obj.minValue === "number") &&
      (obj.maxValue === undefined || typeof obj.maxValue === "number") &&
      (obj.allowDecimals === undefined || typeof obj.allowDecimals === "boolean") &&
      (obj.dateFormat === undefined || typeof obj.dateFormat === "string") &&
      (obj.allowPastDates === undefined || typeof obj.allowPastDates === "boolean") &&
      (obj.allowFutureDates === undefined || typeof obj.allowFutureDates === "boolean") &&
      (obj.requireCountryCode === undefined || typeof obj.requireCountryCode === "boolean") &&
      (obj.countryCode === undefined || typeof obj.countryCode === "string")
    );
  };

  const safeString = (value: unknown, fallback = ""): string => {
    return typeof value === "string" ? value : fallback;
  };

  const safeNumber = (value: unknown, fallback = 60): number => {
    return typeof value === "number" ? value : fallback;
  };

  // Get initial config once
  const initialConfig = getNodeConfig();

  // State for all node types with proper type checking from the start
  const [label, setLabel] = useState(safeString(initialConfig.label));
  const [triggerType, setTriggerType] = useState(safeString(initialConfig.type, "message_contains"));
  const [keywords, setKeywords] = useState<string[]>(
    isStringArray(initialConfig.config?.keywords) ? initialConfig.config.keywords : [],
  );
  const [message, setMessage] = useState(safeString(initialConfig.message));
  const [templateId, setTemplateId] = useState(safeString(initialConfig.templateId));
  const [templateName, setTemplateName] = useState(safeString(initialConfig.templateName));
  const [quickReplies, setQuickReplies] = useState<string[]>(
    isStringArray(initialConfig.options) ? initialConfig.options : [],
  );
  const [quickReplyMessage, setQuickReplyMessage] = useState(safeString(initialConfig.message));
  const [attachmentMessage, setAttachmentMessage] = useState(safeString(initialConfig.message));
  const [fileUrl, setFileUrl] = useState(safeString(initialConfig.fileUrl));
  const [fileName, setFileName] = useState(safeString(initialConfig.fileName));
  const [fileType, setFileType] = useState(safeString(initialConfig.fileType));
  const [variableName, setVariableName] = useState(safeString(initialConfig.variableName));
  const [timeoutSeconds, setTimeoutSeconds] = useState(safeNumber(initialConfig.timeoutSeconds));
  const [routes, setRoutes] = useState<{ keywords: string[]; next: string }[]>(
    isRouteArray(initialConfig.routes) ? initialConfig.routes : [],
  );
  const [fallbackNext, setFallbackNext] = useState(safeString(initialConfig.fallbackNext));
  const [reason, setReason] = useState(safeString(initialConfig.reason));
  const [orderMessage, setOrderMessage] = useState(
    safeString(initialConfig.message, "Thank you for your order! We will process it shortly."),
  );
  const [showPayNowButton, setShowPayNowButton] = useState<boolean>(initialConfig.showPayNowButton === true);
  const [agentId, setAgentId] = useState(safeString(initialConfig.agentId));
  const [agentName, setAgentName] = useState(safeString(initialConfig.agentName));
  const [connectMessage, setConnectMessage] = useState(safeString(initialConfig.message));
  const [newKeyword, setNewKeyword] = useState("");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(false);
  
  // Validate Input fields
  const validationConfig = isValidationConfig(initialConfig.validationConfig) ? initialConfig.validationConfig : {};
  const [validationType, setValidationType] = useState<string>(safeString(initialConfig.validationType, "length"));
  const [errorMessage, setErrorMessage] = useState(safeString(initialConfig.errorMessage));
  const [retryNodeId, setRetryNodeId] = useState(safeString(initialConfig.retryNodeId));
  const [minLength, setMinLength] = useState<number>(safeNumber(validationConfig.minLength, 1));
  const [maxLength, setMaxLength] = useState<number>(safeNumber(validationConfig.maxLength, 100));
  const [pattern, setPattern] = useState(safeString(validationConfig.pattern));
  const [allowedChars, setAllowedChars] = useState(safeString(validationConfig.allowedChars));
  const [customValidation, setCustomValidation] = useState(safeString(initialConfig.customValidation));
  const [minValue, setMinValue] = useState<number | undefined>(validationConfig.minValue);
  const [maxValue, setMaxValue] = useState<number | undefined>(validationConfig.maxValue);
  const [allowDecimals, setAllowDecimals] = useState<boolean>(validationConfig.allowDecimals || false);
  const [dateFormat, setDateFormat] = useState<string>(validationConfig.dateFormat || 'DD/MM/YYYY');
  const [allowPastDates, setAllowPastDates] = useState<boolean>(validationConfig.allowPastDates ?? true);
  const [allowFutureDates, setAllowFutureDates] = useState<boolean>(validationConfig.allowFutureDates ?? true);
  const [requireCountryCode, setRequireCountryCode] = useState<boolean>(validationConfig.requireCountryCode || false);
  const [countryCode, setCountryCode] = useState<string>(validationConfig.countryCode || '+92');

  // Validate Order fields
  const [fallbackMessage, setFallbackMessage] = useState(safeString(initialConfig.fallbackMessage, "Please browse our catalog and place an order."));
  const [fallbackNodeId, setFallbackNodeId] = useState(safeString(initialConfig.fallbackNodeId));

  // Order Summary fields
  const [confirmKeywords, setConfirmKeywords] = useState<string[]>(isStringArray(initialConfig.confirmKeywords) ? initialConfig.confirmKeywords : ['confirm', 'yes']);
  const [editKeywords, setEditKeywords] = useState<string[]>(isStringArray(initialConfig.editKeywords) ? initialConfig.editKeywords : ['edit', 'change']);
  const [editNodeId, setEditNodeId] = useState(safeString(initialConfig.editNodeId));

  // Order Tracking fields
  const [trackingVariable, setTrackingVariable] = useState(safeString(initialConfig.trackingVariable, 'order_id'));
  const [statusMessage, setStatusMessage] = useState(safeString(initialConfig.statusMessage, 'Your order status: '));

  // Fetch agents when component mounts or when node type is connect_agent
  useEffect(() => {
    if (node.type === "connect_agent") {
      fetchAgents();
    }
  }, [node.type]);

  const fetchAgents = async () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return;

    try {
      const user = JSON.parse(storedUser);
      const clientId = getClientIdByRole(user);

      if (!clientId) return;

      setLoadingAgents(true);
      const token = localStorage.getItem("jwt");
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/agents?clientId=${clientId}`, {
        method: "GET",
        headers: {
          ...API_CONFIG.COMMON_HEADERS,
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch agents");
      }

      const data = await response.json();
      // API returns array directly, filter only active agents
      const activeAgents = Array.isArray(data) ? data.filter((agent: Agent) => agent.status === "active") : [];
      setAgents(activeAgents);
    } catch (error) {
      console.error("Error fetching agents:", error);
      toast({
        title: "Error",
        description: "Failed to load agents list",
        variant: "destructive",
      });
    } finally {
      setLoadingAgents(false);
    }
  };

  useEffect(() => {
    const config = getNodeConfig();
    setLabel(safeString(config.label));
    setTriggerType(safeString(config.type, "message_contains"));

    // Safe type checking for keywords
    const configKeywords = config.config?.keywords;
    if (isStringArray(configKeywords)) {
      setKeywords(configKeywords);
    } else {
      setKeywords([]);
    }

    setMessage(safeString(config.message));
    setTemplateId(safeString(config.templateId));
    setTemplateName(safeString(config.templateName));

    // Safe type checking for quickReplies (options)
    const configOptions = config.options;
    if (isStringArray(configOptions)) {
      setQuickReplies(configOptions);
    } else {
      setQuickReplies([]);
    }

    setQuickReplyMessage(safeString(config.message));
    setAttachmentMessage(safeString(config.message));
    setFileUrl(safeString(config.fileUrl));
    setFileName(safeString(config.fileName));
    setFileType(safeString(config.fileType));

    setVariableName(safeString(config.variableName));
    setTimeoutSeconds(safeNumber(config.timeoutSeconds));

    // Safe type checking for routes
    const configRoutes = config.routes;
    if (isRouteArray(configRoutes)) {
      setRoutes(configRoutes);
    } else {
      setRoutes([]);
    }

    setFallbackNext(safeString(config.fallbackNext));
    setReason(safeString(config.reason));
    setOrderMessage(safeString(config.message, "Thank you for your order! We will process it shortly."));
    setShowPayNowButton(config.showPayNowButton === true);
    setAgentId(safeString(config.agentId));
    setAgentName(safeString(config.agentName));
    setConnectMessage(safeString(config.connectMessage));
    
    // Validate Input fields
    const configValidationConfig = isValidationConfig(config.validationConfig) ? config.validationConfig : {};
    setValidationType(safeString(config.validationType, "length"));
    setErrorMessage(safeString(config.errorMessage));
    setRetryNodeId(safeString(config.retryNodeId));
    setMinLength(safeNumber(configValidationConfig.minLength, 1));
    setMaxLength(safeNumber(configValidationConfig.maxLength, 100));
    setPattern(safeString(configValidationConfig.pattern));
    setAllowedChars(safeString(configValidationConfig.allowedChars));
    setCustomValidation(safeString(config.customValidation));
    setMinValue(configValidationConfig.minValue);
    setMaxValue(configValidationConfig.maxValue);
    setAllowDecimals(configValidationConfig.allowDecimals || false);
    setDateFormat(configValidationConfig.dateFormat || 'DD/MM/YYYY');
    setAllowPastDates(configValidationConfig.allowPastDates ?? true);
    setAllowFutureDates(configValidationConfig.allowFutureDates ?? true);
    setRequireCountryCode(configValidationConfig.requireCountryCode || false);
    setCountryCode(configValidationConfig.countryCode || '+92');

    // Validate Order fields
    setFallbackMessage(safeString(config.fallbackMessage, "Please browse our catalog and place an order."));
    setFallbackNodeId(safeString(config.fallbackNodeId));

    // Order Summary fields
    setConfirmKeywords(isStringArray(config.confirmKeywords) ? config.confirmKeywords : ['confirm', 'yes']);
    setEditKeywords(isStringArray(config.editKeywords) ? config.editKeywords : ['edit', 'change']);
    setEditNodeId(safeString(config.editNodeId));

    // Order Tracking fields
    setTrackingVariable(safeString(config.trackingVariable, 'order_id'));
    setStatusMessage(safeString(config.statusMessage, 'Your order status: '));
  }, [node.id]);

  const updateNodeData = () => {
    const baseData: NodeConfigData = { label };

    switch (node.type) {
      case "trigger":
        onUpdateNode(node.id, {
          ...baseData,
          type: triggerType,
          config: { keywords },
        });
        break;
      case "send_message":
        onUpdateNode(node.id, {
          ...baseData,
          message,
        });
        break;
      case "template":
        onUpdateNode(node.id, {
          ...baseData,
          templateId,
          templateName: templates.find((t) => t._id === templateId)?.name || templateName,
        });
        break;
      case "quickreply":
        onUpdateNode(node.id, {
          ...baseData,
          message: quickReplyMessage,
          options: quickReplies.filter((reply) => reply.trim() !== ""),
        });
        break;
      case "send_attachment_message":
        onUpdateNode(node.id, {
          ...baseData,
          message: attachmentMessage,
          fileUrl,
          fileName,
          fileType,
        });
        break;
      case "wait_for_reply":
        onUpdateNode(node.id, {
          ...baseData,
          variableName,
          timeoutSeconds,
        });
        break;
      case "route_by_keyword":
        onUpdateNode(node.id, {
          ...baseData,
          routes: routes.filter((route) => route.keywords.length > 0),
        });
        break;
      case "order_received":
        onUpdateNode(node.id, {
          ...baseData,
          message: orderMessage,
          showPayNowButton,
        });
        break;
      case "connect_agent":
        onUpdateNode(node.id, {
          ...baseData,
          agentId,
          agentName,
          message: connectMessage,
        });
        break;
      case "validate_input":
        onUpdateNode(node.id, {
          ...baseData,
          variableName,
          validationType,
          errorMessage,
          retryNodeId: retryNodeId || undefined,
          customValidation: customValidation || undefined,
          validationConfig: {
            minLength: minLength || undefined,
            maxLength: maxLength || undefined,
            pattern: pattern || undefined,
            allowedChars: allowedChars || undefined,
            minValue: minValue,
            maxValue: maxValue,
            allowDecimals: allowDecimals,
            dateFormat: dateFormat,
            allowPastDates: allowPastDates,
            allowFutureDates: allowFutureDates,
            requireCountryCode: requireCountryCode,
            countryCode: countryCode,
          },
        });
        break;
      case "validate_order":
        onUpdateNode(node.id, {
          ...baseData,
          fallbackMessage,
          fallbackNodeId: fallbackNodeId || undefined,
        });
        break;
      case "order_summary":
        onUpdateNode(node.id, {
          ...baseData,
          message,
          confirmKeywords,
          editKeywords,
          editNodeId: editNodeId || undefined,
        });
        break;
      case "order_tracking":
        onUpdateNode(node.id, {
          ...baseData,
          message,
          trackingVariable,
          statusMessage,
        });
        break;
      case "end":
        onUpdateNode(node.id, {
          ...baseData,
          reason,
        });
        break;
    }
  };

  // Helper function to get node display name
  const getNodeDisplayName = (nodeId: string) => {
    const targetNode = nodes.find((n) => n.id === nodeId);
    if (!targetNode) return nodeId;

    const typeIcons = {
      trigger: "🚀",
      send_message: "💬",
      wait_for_reply: "⏳",
      route_by_keyword: "🔀",
      end: "🛑",
    };

    const icon = typeIcons[targetNode.type as keyof typeof typeIcons] || "📄";
    const nodeLabel = safeString(targetNode.data?.label, `${targetNode.type} node`);

    return `${icon} ${nodeLabel}`;
  };

  // Helper function to get available target nodes (excluding current node)
  const getAvailableTargetNodes = () => {
    return nodes.filter((n) => n.id !== node.id);
  };

  const addKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword("");
    }
  };

  const removeKeyword = (keyword: string) => {
    setKeywords(keywords.filter((k) => k !== keyword));
  };

  const addQuickReply = () => {
    setQuickReplies([...quickReplies, ""]);
  };

  const updateQuickReply = (index: number, value: string) => {
    const updated = [...quickReplies];
    updated[index] = value;
    setQuickReplies(updated);
  };

  const removeQuickReply = (index: number) => {
    setQuickReplies(quickReplies.filter((_, i) => i !== index));
  };

  const renderTriggerFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="triggerType">Trigger Type</Label>
        <Select value={triggerType} onValueChange={setTriggerType}>
          <SelectTrigger>
            <SelectValue placeholder="Select trigger type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="message_contains">Message Contains Keywords</SelectItem>
            <SelectItem value="always">Always Trigger</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {triggerType === "message_contains" && (
        <div>
          <Label>Keywords</Label>
          <div className="flex space-x-2 mb-2">
            <Input
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              placeholder="Enter keyword"
              onKeyPress={(e) => e.key === "Enter" && addKeyword()}
            />
            <Button onClick={addKeyword} size="sm">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-1">
            {keywords.map((keyword, index) => (
              <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                <span>{keyword}</span>
                <button onClick={() => removeKeyword(keyword)} className="ml-1">
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderSendMessageFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Enter your message..."
          className="min-h-[100px]"
        />
      </div>
    </div>
  );

  const renderTemplateFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="templateSelect">Select Template</Label>
        <Select value={templateId} onValueChange={setTemplateId}>
          <SelectTrigger>
            <SelectValue placeholder="Select a template" />
          </SelectTrigger>
          <SelectContent>
            {templates.map((template) => (
              <SelectItem key={safeString(template._id)} value={safeString(template._id)}>
                {template.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {templateId && (
        <div>
          <Label>Template Preview</Label>
          <div className="p-3 bg-muted rounded-md text-sm">
            {templates.find((t) => t._id === templateId)?.body || "Template not found"}
          </div>
        </div>
      )}
    </div>
  );

  const renderQuickReplyFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="quickReplyMessage">Message</Label>
        <Textarea
          id="quickReplyMessage"
          value={quickReplyMessage}
          onChange={(e) => setQuickReplyMessage(e.target.value)}
          placeholder="Enter your message..."
          className="min-h-[100px]"
        />
      </div>

      <div>
        <Label>Quick Reply Options</Label>
        {quickReplies.map((reply, index) => (
          <div key={index} className="flex space-x-2 mb-2">
            <Input
              value={reply}
              onChange={(e) => updateQuickReply(index, e.target.value)}
              placeholder="Quick reply option"
            />
            <Button onClick={() => removeQuickReply(index)} size="sm" variant="outline">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        <Button onClick={addQuickReply} size="sm" variant="outline">
          <Plus className="w-4 h-4 mr-2" />
          Add Quick Reply
        </Button>
      </div>
    </div>
  );

  const renderSendAttachmentFields = () => {
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      try {
        const formData = new FormData();
        formData.append("file", file);

        const token = localStorage.getItem("jwt");
        const response = await fetch(`${API_CONFIG.BASE_URL}/upload`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        if (!response.ok) throw new Error("Upload failed");

        const data = await response.json();
        setFileUrl(data.fileUrl);
        setFileName(file.name);
        setFileType(file.type);

        toast({
          title: "Success",
          description: "File uploaded successfully",
        });
      } catch (error) {
        console.error("Error uploading file:", error);
        toast({
          title: "Error",
          description: "Failed to upload file",
          variant: "destructive",
        });
      }
    };

    return (
      <div className="space-y-4">
        <div>
          <Label htmlFor="attachmentMessage">Message (Optional)</Label>
          <Textarea
            id="attachmentMessage"
            value={attachmentMessage}
            onChange={(e) => setAttachmentMessage(e.target.value)}
            placeholder="Enter optional message..."
            className="min-h-[80px]"
          />
        </div>

        <div>
          <Label htmlFor="fileUpload">Upload File</Label>
          <Input
            id="fileUpload"
            type="file"
            onChange={handleFileUpload}
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
          />
          {fileName && <div className="mt-2 p-2 bg-muted rounded text-xs">📎 {fileName}</div>}
        </div>
      </div>
    );
  };

  const renderWaitForReplyFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="variableName">Variable Name</Label>
        <Input
          id="variableName"
          value={variableName}
          onChange={(e) => setVariableName(e.target.value)}
          placeholder="e.g., customer_name, phone_number"
        />
        <p className="text-xs text-muted-foreground mt-1">The user's reply will be stored in this variable</p>
      </div>

      <div>
        <Label htmlFor="timeoutSeconds">Timeout (seconds)</Label>
        <Input
          id="timeoutSeconds"
          type="number"
          value={timeoutSeconds.toString()}
          onChange={(e) => setTimeoutSeconds(parseInt(e.target.value) || 60)}
          min="10"
          max="3600"
        />
        <p className="text-xs text-muted-foreground mt-1">How long to wait for user reply (10-3600 seconds)</p>
      </div>
    </div>
  );

  const renderRouteByKeywordFields = () => {
    const addRoute = () => {
      setRoutes([...routes, { keywords: [], next: "" }]);
    };

    const updateRoute = (index: number, field: "keywords" | "next", value: any) => {
      const updated = [...routes];
      updated[index] = { ...updated[index], [field]: value };
      setRoutes(updated);
    };

    const removeRoute = (index: number) => {
      setRoutes(routes.filter((_, i) => i !== index));
    };

    const addKeywordToRoute = (routeIndex: number, keyword: string) => {
      if (keyword.trim()) {
        const updated = [...routes];
        if (!updated[routeIndex].keywords.includes(keyword.trim())) {
          updated[routeIndex].keywords.push(keyword.trim());
          setRoutes(updated);
        }
      }
    };

    const removeKeywordFromRoute = (routeIndex: number, keyword: string) => {
      const updated = [...routes];
      updated[routeIndex].keywords = updated[routeIndex].keywords.filter((k) => k !== keyword);
      setRoutes(updated);
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Label>Keyword Routes</Label>
          <Button onClick={addRoute} size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add Route
          </Button>
        </div>

        {routes.map((route, routeIndex) => (
          <Card key={routeIndex} className="p-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Route {routeIndex + 1}</Label>
                <Button onClick={() => removeRoute(routeIndex)} size="sm" variant="ghost">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              <div>
                <Label className="text-xs">Keywords</Label>
                <div className="flex space-x-2 mb-2">
                  <Input
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    placeholder="Enter keyword"
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        addKeywordToRoute(routeIndex, newKeyword);
                        setNewKeyword("");
                      }
                    }}
                  />
                  <Button
                    onClick={() => {
                      addKeywordToRoute(routeIndex, newKeyword);
                      setNewKeyword("");
                    }}
                    size="sm"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {route.keywords.map((keyword, keywordIndex) => (
                    <Badge key={keywordIndex} variant="secondary" className="flex items-center space-x-1">
                      <span>{keyword}</span>
                      <button onClick={() => removeKeywordFromRoute(routeIndex, keyword)}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label className="text-xs">Target Node</Label>
                <Select value={route.next} onValueChange={(value) => updateRoute(routeIndex, "next", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target node" />
                  </SelectTrigger>
                  <SelectContent>
                    {getAvailableTargetNodes().map((targetNode) => (
                      <SelectItem key={targetNode.id} value={targetNode.id}>
                        {getNodeDisplayName(targetNode.id)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </Card>
        ))}

        {routes.length === 0 && (
          <div className="text-center py-4 text-muted-foreground">
            <p>No routes configured. Click "Add Route" to create keyword-based routing.</p>
          </div>
        )}
      </div>
    );
  };

  const renderOrderReceivedFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="orderMessage">Order Confirmation Message</Label>
        <Textarea
          id="orderMessage"
          value={orderMessage}
          onChange={(e) => setOrderMessage(e.target.value)}
          placeholder="Thank you for your order! We will process it shortly."
          rows={4}
        />
        <p className="text-xs text-muted-foreground mt-1">Message sent when an order is received</p>
      </div>

      <div className="flex items-center space-x-2">
        <Switch id="showPayNowButton" checked={showPayNowButton} onCheckedChange={setShowPayNowButton} />
        <Label htmlFor="showPayNowButton" className="text-sm">
          Show Pay Now Button
        </Label>
      </div>
      {showPayNowButton && (
        <div className="bg-muted p-3 rounded-md text-sm">
          <p className="text-muted-foreground">
            When enabled, a "Pay Now" button will be sent to the customer after the order confirmation message.
          </p>
        </div>
      )}
    </div>
  );

  const renderValidateOrderFields = () => (
    <div className="space-y-4">
      <div className="bg-orange-50 dark:bg-orange-950 p-3 rounded-lg border border-orange-200 dark:border-orange-800">
        <p className="text-sm text-orange-800 dark:text-orange-200">
          <strong>Order Validation:</strong> This node checks if the user's message contains an order. 
          If no order is detected, it will send a fallback message and redirect to the specified node.
        </p>
      </div>

      <div>
        <Label htmlFor="fallbackMessage">Fallback Message</Label>
        <Textarea
          id="fallbackMessage"
          value={fallbackMessage}
          onChange={(e) => setFallbackMessage(e.target.value)}
          placeholder="Please browse our catalog and place an order."
          rows={3}
        />
        <p className="text-xs text-muted-foreground mt-1">Message to send when no order is detected</p>
      </div>

      <div>
        <Label htmlFor="fallbackNodeId">Fallback Node</Label>
        <Select value={fallbackNodeId || "none"} onValueChange={(value) => setFallbackNodeId(value === "none" ? "" : value)}>
          <SelectTrigger id="fallbackNodeId">
            <SelectValue placeholder="Select fallback node" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None (end flow)</SelectItem>
            {getAvailableTargetNodes().map((n) => (
              <SelectItem key={n.id} value={n.id}>
                {getNodeDisplayName(n.id)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground mt-1">Node to redirect to when no order is found</p>
      </div>

      <div className="bg-muted/50 p-3 rounded-lg border">
        <h4 className="text-sm font-medium mb-2">Flow Behavior</h4>
        <ul className="text-xs text-muted-foreground space-y-1">
          <li>✓ <strong>Order Found:</strong> Continue to next node (bottom handle)</li>
          <li>✗ <strong>No Order:</strong> Send fallback message and go to fallback node (right handle)</li>
        </ul>
      </div>
    </div>
  );

  const renderEndFields = () => (
    <div className="space-y-4">
      <div>
        <Label htmlFor="reason">End Reason (Optional)</Label>
        <Input
          id="reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="e.g., Information provided, User opted out"
        />
        <p className="text-xs text-muted-foreground mt-1">Reason why the flow is ending (for analytics)</p>
      </div>
    </div>
  );

  const renderConnectAgentFields = () => {
    const handleAgentSelect = (selectedAgentId: string) => {
      setAgentId(selectedAgentId);
      const selectedAgent = agents.find((agent) => agent._id === selectedAgentId);
      if (selectedAgent) {
        setAgentName(selectedAgent.name);
      }
    };

    return (
      <div className="space-y-4">
        <div>
          <Label htmlFor="agentSelect">Select Agent</Label>
          <Select value={agentId} onValueChange={handleAgentSelect} disabled={loadingAgents}>
            <SelectTrigger>
              <SelectValue placeholder={loadingAgents ? "Loading agents..." : "Select an agent"} />
            </SelectTrigger>
            <SelectContent>
              {agents.length === 0 && !loadingAgents ? (
                <SelectItem value="no-agents" disabled>
                  No active agents available
                </SelectItem>
              ) : (
                agents.map((agent) => (
                  <SelectItem key={agent._id} value={agent._id}>
                    {agent.name} ({agent.email})
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground mt-1">Choose an agent to handle this conversation</p>
        </div>

        <div>
          <Label htmlFor="connectMessage">Transfer Message (Optional)</Label>
          <Textarea
            id="connectMessage"
            value={connectMessage}
            onChange={(e) => setConnectMessage(e.target.value)}
            placeholder="Message to send when connecting to agent"
            rows={3}
          />
          <p className="text-xs text-muted-foreground mt-1">Custom message to display when transferring to the agent</p>
        </div>
      </div>
    );
  };

  const renderValidateInputFields = () => {
    // Auto-populate variable name based on validation type
    const validationTypeVariableMap: Record<string, string> = {
      name: "customer_name",
      email: "customer_email",
      phone: "customer_phone",
      address: "customer_address",
      cnic: "customer_cnic",
      number: "input_number",
      date: "input_date",
      order: "validate_order"
    };

    const handleValidationTypeChange = (newType: string) => {
      setValidationType(newType);
      // Auto-populate variable name if it's a predefined type
      if (validationTypeVariableMap[newType]) {
        setVariableName(validationTypeVariableMap[newType]);
      }
    };

    const isVariableNameDisabled = validationType in validationTypeVariableMap;

    return (
      <div className="space-y-4">
        <div>
          <Label htmlFor="validationType">Validation Type</Label>
          <Select value={validationType} onValueChange={handleValidationTypeChange}>
            <SelectTrigger id="validationType">
              <SelectValue placeholder="Select validation type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Name (2-50 chars, letters & spaces only)</SelectItem>
              <SelectItem value="email">Email (valid format, max 100 chars)</SelectItem>
              <SelectItem value="phone">Phone (10-15 digits)</SelectItem>
              <SelectItem value="address">Address (5-200 chars, alphanumeric)</SelectItem>
              <SelectItem value="cnic">CNIC (13 digits with optional hyphens)</SelectItem>
              <SelectItem value="number">Number (numeric validation)</SelectItem>
              <SelectItem value="date">Date (format validation)</SelectItem>
              <SelectItem value="length">Length (custom min/max)</SelectItem>
              <SelectItem value="pattern">Pattern (regex)</SelectItem>
              <SelectItem value="order">Order (validates order catalog message)</SelectItem>
              <SelectItem value="custom">Custom (regex + allowed chars)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground mt-1">Type of validation to perform</p>
        </div>

        <div>
          <Label htmlFor="variableName">Variable Name</Label>
          <Input
            id="variableName"
            value={variableName}
            onChange={(e) => setVariableName(e.target.value)}
            placeholder="e.g., customer_name, email, phone"
            disabled={isVariableNameDisabled}
            className={isVariableNameDisabled ? "bg-muted cursor-not-allowed" : ""}
          />
          <p className="text-xs text-muted-foreground mt-1">
            {isVariableNameDisabled ? "Auto-populated based on validation type" : "The variable name to validate"}
          </p>
        </div>

        {/* Order validation fields */}
        {validationType === "order" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="errorMessage">Error Message</Label>
              <Textarea
                id="errorMessage"
                value={errorMessage}
                onChange={(e) => setErrorMessage(e.target.value)}
                placeholder="❌ Please Send a valid Order from Catalog"
                className="min-h-[60px]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="retryNodeId">Retry Node (Fallback)</Label>
              <Select value={retryNodeId} onValueChange={setRetryNodeId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select node to retry from" />
                </SelectTrigger>
                <SelectContent>
                  {nodes
                    .filter((n) => n.id !== node.id)
                    .map((n) => (
                      <SelectItem key={n.id} value={n.id}>
                        {(n.data as any).label || n.id}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Node to redirect to when order validation fails
              </p>
            </div>
          </>
        )}

        {/* Length validation fields - only for name and length types */}
        {(validationType === "length" || validationType === "name") && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minLength">Min Length</Label>
              <Input
                id="minLength"
                type="number"
                value={minLength}
                onChange={(e) => setMinLength(parseInt(e.target.value) || 1)}
                placeholder="Minimum length"
              />
            </div>
            <div>
              <Label htmlFor="maxLength">Max Length</Label>
              <Input
                id="maxLength"
                type="number"
                value={maxLength}
                onChange={(e) => setMaxLength(parseInt(e.target.value) || 100)}
                placeholder="Maximum length"
              />
            </div>
          </div>
        )}

        {/* Phone validation fields - removed min/max fields */}
        {validationType === "phone" && (
          <>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="requireCountryCode"
                checked={requireCountryCode || false}
                onChange={(e) => setRequireCountryCode(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="requireCountryCode" className="cursor-pointer">Require Country Code</Label>
            </div>
            {requireCountryCode && (
              <div>
                <Label htmlFor="countryCode">Country Code</Label>
                <Input
                  id="countryCode"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  placeholder="e.g., +92, +1, +971"
                />
                <p className="text-xs text-muted-foreground mt-1">Expected country code (e.g., +92 for Pakistan)</p>
              </div>
            )}
          </>
        )}

        {/* Number validation fields */}
        {validationType === "number" && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="minValue">Min Value</Label>
                <Input
                  id="minValue"
                  type="number"
                  value={minValue}
                  onChange={(e) => setMinValue(parseInt(e.target.value))}
                  placeholder="Minimum value"
                />
              </div>
              <div>
                <Label htmlFor="maxValue">Max Value</Label>
                <Input
                  id="maxValue"
                  type="number"
                  value={maxValue}
                  onChange={(e) => setMaxValue(parseInt(e.target.value))}
                  placeholder="Maximum value"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="allowDecimals"
                checked={allowDecimals || false}
                onChange={(e) => setAllowDecimals(e.target.checked)}
                className="w-4 h-4"
              />
              <Label htmlFor="allowDecimals" className="cursor-pointer">Allow Decimal Numbers</Label>
            </div>
          </>
        )}

        {/* Date validation fields */}
        {validationType === "date" && (
          <>
            <div>
              <Label htmlFor="dateFormat">Date Format</Label>
              <Select value={dateFormat || "DD/MM/YYYY"} onValueChange={setDateFormat}>
                <SelectTrigger id="dateFormat">
                  <SelectValue placeholder="Select date format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY (e.g., 25/12/2024)</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY (e.g., 12/25/2024)</SelectItem>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD (e.g., 2024-12-25)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="allowPastDates"
                  checked={allowPastDates !== false}
                  onChange={(e) => setAllowPastDates(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="allowPastDates" className="cursor-pointer">Allow Past Dates</Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="allowFutureDates"
                  checked={allowFutureDates !== false}
                  onChange={(e) => setAllowFutureDates(e.target.checked)}
                  className="w-4 h-4"
                />
                <Label htmlFor="allowFutureDates" className="cursor-pointer">Allow Future Dates</Label>
              </div>
            </div>
          </>
        )}

        {/* Pattern and custom validation fields */}
        {(validationType === "pattern" || validationType === "custom") && (
          <div>
            <Label htmlFor="pattern">Regex Pattern</Label>
            <Input
              id="pattern"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="e.g., ^[A-Za-z]+$"
            />
            <p className="text-xs text-muted-foreground mt-1">Regular expression pattern to match</p>
          </div>
        )}

        {validationType === "custom" && (
          <>
            <div>
              <Label htmlFor="allowedChars">Allowed Characters</Label>
              <Input
                id="allowedChars"
                value={allowedChars}
                onChange={(e) => setAllowedChars(e.target.value)}
                placeholder="e.g., A-Za-z0-9 "
              />
              <p className="text-xs text-muted-foreground mt-1">Characters allowed in the input</p>
            </div>
            
            <div>
              <Label htmlFor="customValidation">Custom Validation Logic (Optional)</Label>
              <Textarea
                id="customValidation"
                value={customValidation}
                onChange={(e) => setCustomValidation(e.target.value)}
                placeholder="Optional: Add custom validation description or logic"
                rows={3}
              />
              <p className="text-xs text-muted-foreground mt-1">Describe any additional validation rules</p>
            </div>
          </>
        )}

        <div>
          <Label htmlFor="errorMessage">Error Message</Label>
          <Textarea
            id="errorMessage"
            value={errorMessage}
            onChange={(e) => setErrorMessage(e.target.value)}
            placeholder="❌ Please enter a valid value."
            rows={2}
          />
          <p className="text-xs text-muted-foreground mt-1">Message to send when validation fails</p>
        </div>

        <div>
          <Label htmlFor="retryNodeId">Retry Node (Optional)</Label>
          <Select value={retryNodeId || "none"} onValueChange={(value) => setRetryNodeId(value === "none" ? "" : value)}>
            <SelectTrigger id="retryNodeId">
              <SelectValue placeholder="Select node to retry from" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None (use default flow)</SelectItem>
              {getAvailableTargetNodes().map((n) => (
                <SelectItem key={n.id} value={n.id}>
                  {getNodeDisplayName(n.id)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground mt-1">Node to jump to when validation fails (uses "invalid" handle if not set)</p>
        </div>

        <div className="bg-muted/50 p-3 rounded-lg border">
          <h4 className="text-sm font-medium mb-2">Validation Guide</h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li><strong>Name:</strong> 2-50 chars, letters and spaces only</li>
            <li><strong>Email:</strong> Valid email format, max 100 chars</li>
            <li><strong>Phone:</strong> 10-15 digits, country code optional</li>
            <li><strong>Address:</strong> 5-200 chars, alphanumeric with ,.-, allowed</li>
            <li><strong>CNIC:</strong> 13 digits with optional hyphens (XXXXX-XXXXXXX-X)</li>
            <li><strong>Number:</strong> Numeric only, optional min/max and decimals</li>
            <li><strong>Date:</strong> Format validation with past/future date rules</li>
            <li><strong>Length:</strong> Custom min/max character limits</li>
            <li><strong>Order:</strong> Validates that message contains order catalog information</li>
            <li><strong>Pattern:</strong> Custom regex validation</li>
            <li><strong>Custom:</strong> Regex + allowed characters</li>
          </ul>
        </div>

        {/* Validation Testing Panel */}
        <ValidationTestingPanel 
          validationType={validationType}
          validationConfig={{
            minLength,
            maxLength,
            pattern,
            allowedChars,
            minValue,
            maxValue,
            allowDecimals,
            dateFormat,
            allowPastDates,
            allowFutureDates,
            requireCountryCode,
            countryCode,
          }}
          customValidation={customValidation}
        />
      </div>
    );
  };

  const renderOrderSummaryFields = () => (
    <div className="space-y-4">
      <div className="bg-purple-50 dark:bg-purple-950 p-3 rounded-lg border border-purple-200 dark:border-purple-800">
        <p className="text-sm text-purple-800 dark:text-purple-200">
          <strong>Order Summary:</strong> Displays the order summary and asks for confirmation or edits.
        </p>
      </div>

      <div>
        <Label htmlFor="message">Summary Message</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="📋 Here is your order summary:"
          rows={2}
        />
        <p className="text-xs text-muted-foreground mt-1">Message to display with the order summary</p>
      </div>

      <div>
        <Label htmlFor="confirmKeywords">Confirm Keywords</Label>
        <Input
          id="confirmKeywords"
          value={confirmKeywords.join(', ')}
          onChange={(e) => setConfirmKeywords(e.target.value.split(',').map(k => k.trim()).filter(Boolean))}
          placeholder="confirm, yes, proceed"
        />
        <p className="text-xs text-muted-foreground mt-1">Keywords to confirm the order (comma-separated)</p>
      </div>

      <div>
        <Label htmlFor="editKeywords">Edit Keywords</Label>
        <Input
          id="editKeywords"
          value={editKeywords.join(', ')}
          onChange={(e) => setEditKeywords(e.target.value.split(',').map(k => k.trim()).filter(Boolean))}
          placeholder="edit, change, modify"
        />
        <p className="text-xs text-muted-foreground mt-1">Keywords to edit the order (comma-separated)</p>
      </div>

      <div>
        <Label htmlFor="editNodeId">Edit Node (Optional)</Label>
        <Select value={editNodeId || "none"} onValueChange={(value) => setEditNodeId(value === "none" ? "" : value)}>
          <SelectTrigger id="editNodeId">
            <SelectValue placeholder="Select node to edit from" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None (continue flow)</SelectItem>
            {getAvailableTargetNodes().map((n) => (
              <SelectItem key={n.id} value={n.id}>
                {getNodeDisplayName(n.id)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground mt-1">Node to jump to when user wants to edit</p>
      </div>
    </div>
  );

  const renderOrderTrackingFields = () => (
    <div className="space-y-4">
      <div className="bg-indigo-50 dark:bg-indigo-950 p-3 rounded-lg border border-indigo-200 dark:border-indigo-800">
        <p className="text-sm text-indigo-800 dark:text-indigo-200">
          <strong>Order Tracking:</strong> Displays order tracking information to the customer.
        </p>
      </div>

      <div>
        <Label htmlFor="message">Tracking Message</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="📦 Track your order:"
          rows={2}
        />
        <p className="text-xs text-muted-foreground mt-1">Message to display before tracking info</p>
      </div>

      <div>
        <Label htmlFor="trackingVariable">Tracking Variable</Label>
        <Input
          id="trackingVariable"
          value={trackingVariable}
          onChange={(e) => setTrackingVariable(e.target.value)}
          placeholder="order_id"
        />
        <p className="text-xs text-muted-foreground mt-1">Variable name containing the order ID to track</p>
      </div>

      <div>
        <Label htmlFor="statusMessage">Status Message Prefix</Label>
        <Input
          id="statusMessage"
          value={statusMessage}
          onChange={(e) => setStatusMessage(e.target.value)}
          placeholder="Your order status: "
        />
        <p className="text-xs text-muted-foreground mt-1">Text to show before the order status</p>
      </div>
    </div>
  );

  const renderNodeSpecificFields = () => {
    switch (node.type) {
      case "trigger":
        return renderTriggerFields();
      case "send_message":
        return renderSendMessageFields();
      case "template":
        return renderTemplateFields();
      case "quickreply":
        return renderQuickReplyFields();
      case "send_attachment_message":
        return renderSendAttachmentFields();
      case "wait_for_reply":
        return renderWaitForReplyFields();
      case "route_by_keyword":
        return renderRouteByKeywordFields();
      case "order_received":
        return renderOrderReceivedFields();
      case "connect_agent":
        return renderConnectAgentFields();
      case "validate_input":
        return renderValidateInputFields();
      case "validate_order":
        return renderValidateOrderFields();
      case "order_summary":
        return renderOrderSummaryFields();
      case "order_tracking":
        return renderOrderTrackingFields();
      case "end":
        return renderEndFields();
      default:
        return <div>No configuration available for this node type.</div>;
    }
  };

  const getNodeTypeIcon = () => {
    const icons = {
      trigger: "🚀",
      send_message: "💬",
      template: "📄",
      quickreply: "⚡",
      send_attachment_message: "📎",
      wait_for_reply: "⏳",
      route_by_keyword: "🔀",
      order_received: "📦",
      connect_agent: "👤",
      validate_input: "✓",
      validate_order: "🛒",
      end: "🛑",
    };
    return icons[node.type as keyof typeof icons] || "📄";
  };

  const getNodeTypeName = () => {
    const names = {
      trigger: "Trigger",
      send_message: "Send Message",
      template: "Template",
      quickreply: "Quick Reply",
      send_attachment_message: "Multimedia Message",
      wait_for_reply: "Wait for Reply",
      route_by_keyword: "Route by Keyword",
      order_received: "Order Received",
      connect_agent: "Connect Agent",
      validate_input: "Validate Input",
      validate_order: "Validate Order",
      end: "End Flow",
    };
    return names[node.type as keyof typeof names] || node.type;
  };

  return (
    <div className="w-96 border-l border-dashboard-border bg-card h-full overflow-y-auto">
      <Card className="h-full rounded-none border-0">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-lg">{getNodeTypeIcon()}</span>
              <CardTitle className="text-lg">Configure Node</CardTitle>
            </div>
            <Button onClick={onClose} size="sm" variant="ghost">
              <X className="w-4 h-4" />
            </Button>
          </div>
          <Badge variant="outline" className="w-fit">
            {getNodeTypeName()}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-6">
          <div>
            <Label htmlFor="nodeLabel">Node Label</Label>
            <Input
              id="nodeLabel"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Enter node label"
            />
          </div>

          {renderNodeSpecificFields()}

          <div className="flex space-x-2 pt-4 border-t">
            <Button onClick={updateNodeData} className="flex-1">
              <Settings className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
            {onDuplicateNode && (
              <Button 
                onClick={() => onDuplicateNode(node.id)} 
                variant="outline" 
                size="sm"
                title="Duplicate Node (Ctrl+D)"
              >
                <Copy className="w-4 h-4" />
              </Button>
            )}
            <Button onClick={() => onDeleteNode(node.id)} variant="destructive" size="sm">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
