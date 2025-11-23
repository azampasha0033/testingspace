
export interface ChatMessage {
  id: string;
  body: string;
  fromMe: boolean;
  timestamp: number;
  type: string;
  hasMedia?: boolean;
  mediaUrl?: string;
  from?: string;
  to?: string;
  ack?: number; // 0: pending, 1: sent, 2: delivered, 3: read, 4: played
  orderInfo?: {
    subtotal: number;
    total: number;
    currency: string;
    products: Array<{
      id: string;
      name: string;
      price: number;
      quantity: number;
    }>;
  };
}
