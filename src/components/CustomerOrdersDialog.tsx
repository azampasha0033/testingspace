import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { RefreshCw, ShoppingCart, Package } from 'lucide-react';
import { orderService, Order } from '@/services/orderService';
import { toast } from 'sonner';

// Utility functions to clean display IDs
const cleanOrderId = (orderId?: string) => {
  if (!orderId) return '-';
  const parts = orderId.split('_');
  return parts[parts.length - 1];
};

const cleanPhoneNumber = (phone?: string) => {
  if (!phone) return '-';
  return phone.replace(/@c\.us/g, '');
};

interface CustomerOrdersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  clientId: string;
}

export const CustomerOrdersDialog: React.FC<CustomerOrdersDialogProps> = ({
  open,
  onOpenChange,
  customerId,
  clientId,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const fetchCustomerOrders = async () => {
    if (!clientId || !customerId) return;
    
    try {
      setLoading(true);
      const data = await orderService.getOrders(clientId, customerId);
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching customer orders:', error);
      toast.error('Failed to load customer orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && customerId && clientId) {
      fetchCustomerOrders();
    }
  }, [open, customerId, clientId]);

  const getStatusBadgeClass = (status?: Order['status']) => {
    switch (status) {
      case 'delivered': return 'bg-green-500';
      case 'shipped': return 'bg-purple-500';
      case 'processing': return 'bg-blue-500';
      case 'cancelled': return 'bg-red-500';
      default: return '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] w-[95vw] sm:w-[90vw]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg md:text-xl">
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
            Customer Orders
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm break-all">
            All orders for: {cleanPhoneNumber(customerId)}
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-2 mb-3 sm:mb-4">
          <Button onClick={fetchCustomerOrders} variant="outline" className="h-8 sm:h-9 md:h-10 text-xs sm:text-sm" disabled={loading}>
            <RefreshCw className={`w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <ScrollArea className="h-[55vh] sm:h-[60vh] pr-2 sm:pr-4">
          {loading ? (
            <div className="text-center py-6 sm:py-8">
              <RefreshCw className="w-5 h-5 sm:w-6 sm:h-6 animate-spin mx-auto mb-2" />
              <p className="text-xs sm:text-sm">Loading orders...</p>
            </div>
          ) : orders.length === 0 ? (
            <Card>
              <CardContent className="py-6 sm:py-8 text-center text-muted-foreground">
                <Package className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 opacity-50" />
                <p className="text-xs sm:text-sm">No orders found for this customer</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2 sm:space-y-3">
              {orders.map((order) => (
                <Card 
                  key={order._id} 
                  className="cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]" 
                  onClick={() => setSelectedOrder(order)}
                >
                  <CardContent className="p-2.5 sm:p-3 md:p-4">
                    <div className="flex flex-col gap-2 mb-2 sm:mb-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-[10px] sm:text-xs text-muted-foreground truncate">
                            Ref: {cleanOrderId(order.orderId)}
                          </p>
                          <p className="text-xs sm:text-sm font-medium mt-0.5 sm:mt-1">{order.products?.length || 0} item(s)</p>
                        </div>
                        <Badge className={`${getStatusBadgeClass(order.status)} text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5`}>
                          {order.status || 'pending'}
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-1 sm:space-y-1.5">
                      {order.products?.slice(0, 2).map((product, idx) => (
                        <div key={idx} className="flex justify-between text-[10px] sm:text-xs md:text-sm gap-2">
                          <span className="text-muted-foreground truncate flex-1">{product.name}</span>
                          <span className="font-medium whitespace-nowrap text-[10px] sm:text-xs">
                            {product.quantity}x {order.currency} {(product.price || 0).toFixed(2)}
                          </span>
                        </div>
                      ))}
                      {order.products?.length > 2 && (
                        <p className="text-[10px] sm:text-xs text-muted-foreground">
                          +{order.products.length - 2} more items
                        </p>
                      )}
                    </div>

                    <Separator className="my-2 sm:my-3" />

                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 sm:gap-2">
                      <span className="text-[10px] sm:text-xs text-muted-foreground">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-'}
                      </span>
                      <span className="text-sm sm:text-base md:text-lg font-bold whitespace-nowrap">
                        {order.currency} {order.total.toFixed(2)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Order Detail View */}
        {selectedOrder && (
          <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto w-[95vw] sm:w-[90vw] p-4 sm:p-6">
              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg md:text-xl">Order Details</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm break-all">
                  Ref: {cleanOrderId(selectedOrder.orderId)}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-3 sm:space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:gap-4">
                  <div>
                    <Label className="text-xs sm:text-sm text-muted-foreground">Order Reference</Label>
                    <p className="font-mono text-[10px] sm:text-xs md:text-sm break-all mt-1">{cleanOrderId(selectedOrder.orderId)}</p>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm text-muted-foreground">Status</Label>
                    <div className="mt-1">
                      <Badge className={`${getStatusBadgeClass(selectedOrder.status)} text-xs`}>
                        {selectedOrder.status || 'pending'}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm text-muted-foreground">Order Date</Label>
                    <p className="text-[10px] sm:text-xs md:text-sm mt-1">
                      {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : '-'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm text-muted-foreground">Customer</Label>
                    <p className="text-[10px] sm:text-xs md:text-sm break-all mt-1">{cleanPhoneNumber(selectedOrder.customerId)}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label className="text-sm sm:text-base md:text-lg font-semibold mb-2 sm:mb-3 block">Products</Label>
                  <div className="space-y-2">
                    {selectedOrder.products?.map((product, idx) => (
                      <div key={idx} className="flex flex-col gap-2 p-2 sm:p-3 bg-muted rounded">
                        <div className="flex-1">
                          <p className="font-medium text-xs sm:text-sm md:text-base break-words">{product.name}</p>
                          <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground mt-0.5">
                            Quantity: {product.quantity}
                          </p>
                        </div>
                        <div className="flex justify-between items-center">
                          <p className="font-medium text-xs sm:text-sm md:text-base">
                            {product.currency || selectedOrder.currency} {(product.price || 0).toFixed(2)}
                          </p>
                          <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">
                            Total: {(product.price * product.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                <div>
                  <div className="flex justify-between text-xs sm:text-sm md:text-base mb-2">
                    <span>Subtotal:</span>
                    <span className="font-medium">{selectedOrder.currency} {selectedOrder.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-sm sm:text-base md:text-lg">
                    <span>Total:</span>
                    <span>{selectedOrder.currency} {selectedOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                {selectedOrder.notes && (
                  <>
                    <Separator />
                    <div>
                      <Label className="text-xs sm:text-sm text-muted-foreground">Notes</Label>
                      <p className="text-[10px] sm:text-xs md:text-sm mt-1 p-2 sm:p-3 bg-muted rounded break-words">{selectedOrder.notes}</p>
                    </div>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
};
