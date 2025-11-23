
import { Node } from '@xyflow/react';

export interface NodeConfigData extends Record<string, unknown> {
  label?: string;
  type?: string;
  config?: {
    keywords?: string[];
    message?: string;
    templateId?: string;
    templateName?: string;
  };
  [key: string]: unknown;
}

export type FlowNode = Node<NodeConfigData>;

export interface FlowDefinitionBase {
  _id?: string;
  clientId: string;
  name: string;
  status?: string;
  flowtype?: "orderflow" | "support" | "general" | string;
  createdAt?: string;
  updatedAt?: string;
}
