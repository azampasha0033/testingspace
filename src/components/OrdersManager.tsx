import React, { useState, useMemo } from 'react';
import { useOrders } from '@/hooks/useOrders';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Trash2, RefreshCw, ShoppingCart, Eye, Search, Filter } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Order, OrderProduct } from '@/services/orderService';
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

interface OrdersManagerProps {
  clientId: string;
}

export const OrdersManager: React.FC<OrdersManagerProps> = ({ clientId }) => {
  const { orders, loading, fetchOrders, createOrder, addManualOrder, updateOrderStatus, deleteOrder } = useOrders(clientId);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isManualDialogOpen, setIsManualDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | Order['status']>('all');

  if (!clientId) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="py-8 text-center">
            <p className="text-muted-foreground">Unable to load orders. Client ID not found.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const [formData, setFormData] = useState<Partial<Order>>({
    customerId: '',
    chatId: '',
    total: 0,
    subtotal: 0,
    currency: 'USD',
    products: [],
    notes: '',
  });

  const [productForm, setProductForm] = useState<OrderProduct>({
    id: '',
    name: '',
    price: 0,
    quantity: 1,
  });

  const handleAddProduct = () => {
    if (!productForm.id || !productForm.name || productForm.price <= 0) {
      return;
    }
    setFormData(prev => ({
      ...prev,
      products: [...(prev.products || []), { ...productForm }],
    }));
    setProductForm({ id: '', name: '', price: 0, quantity: 1 });
  };

  const handleRemoveProduct = (index: number) => {
    setFormData(prev => ({
      ...prev,
      products: prev.products?.filter((_, i) => i !== index) || [],
    }));
  };

  const calculateTotals = () => {
    const subtotal = (formData.products || []).reduce((sum, p) => sum + (p.price * p.quantity), 0);
    setFormData(prev => ({ ...prev, subtotal, total: subtotal }));
  };

  React.useEffect(() => {
    calculateTotals();
  }, [formData.products]);

  const handleSubmitOrder = async (isManual: boolean) => {
    if (!formData.customerId || !formData.chatId || !formData.products || formData.products.length === 0) {
      toast.error('Please fill in all required fields and add at least one product');
      return;
    }

    try {
      const orderData = {
        clientId,
        customerId: formData.customerId!,
        chatId: formData.chatId!,
        total: formData.total!,
        subtotal: formData.subtotal!,
        currency: formData.currency!,
        products: formData.products!,
        notes: formData.notes,
      };

      if (isManual) {
        await addManualOrder(orderData);
        setIsManualDialogOpen(false);
      } else {
        await createOrder(orderData);
        setIsCreateDialogOpen(false);
      }

      setFormData({
        customerId: '',
        chatId: '',
        total: 0,
        subtotal: 0,
        currency: 'USD',
        products: [],
        notes: '',
      });
    } catch (error) {
      console.error('Error submitting order:', error);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: Order['status']) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setIsDetailsDialogOpen(true);
  };

  // Filter orders based on search and active tab
  const filteredOrders = useMemo(() => {
    if (!Array.isArray(orders)) return [];
    
    let filtered = orders;

    // Filter by status tab
    if (activeTab !== 'all') {
      filtered = filtered.filter(order => order.status === activeTab);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(order => 
        order._id?.toLowerCase().includes(query) ||
        order.customerId?.toLowerCase().includes(query) ||
        order.chatId?.toLowerCase().includes(query) ||
        order.orderId?.toLowerCase().includes(query) ||
        order.products?.some(p => p.name?.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [orders, activeTab, searchQuery]);

  // Count orders by status
  const statusCounts = useMemo(() => {
    if (!Array.isArray(orders)) return { all: 0, pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 };
    
    return {
      all: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      delivered: orders.filter(o => o.status === 'delivered').length,
      cancelled: orders.filter(o => o.status === 'cancelled').length,
    };
  }, [orders]);

  const getStatusColor = (status?: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500';
      case 'processing': return 'bg-blue-500';
      case 'shipped': return 'bg-purple-500';
      case 'delivered': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const OrderForm = () => (
    <div className="space-y-4">
      <div>
        <Label>Customer ID</Label>
        <Input
          value={formData.customerId}
          onChange={(e) => setFormData(prev => ({ ...prev, customerId: e.target.value }))}
          placeholder="customer123"
        />
      </div>
      <div>
        <Label>Chat ID</Label>
        <Input
          value={formData.chatId}
          onChange={(e) => setFormData(prev => ({ ...prev, chatId: e.target.value }))}
          placeholder="chat123"
        />
      </div>
      <div>
        <Label>Currency</Label>
        <Select value={formData.currency} onValueChange={(val) => setFormData(prev => ({ ...prev, currency: val }))}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="USD">USD</SelectItem>
            <SelectItem value="EUR">EUR</SelectItem>
            <SelectItem value="GBP">GBP</SelectItem>
            <SelectItem value="PKR">PKR</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="border-t pt-4">
        <Label className="text-base md:text-lg">Products</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 mt-2">
          <Input
            placeholder="Product ID"
            value={productForm.id}
            onChange={(e) => setProductForm(prev => ({ ...prev, id: e.target.value }))}
            className="h-10"
          />
          <Input
            placeholder="Product Name"
            value={productForm.name}
            onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
            className="h-10"
          />
          <Input
            type="number"
            placeholder="Price"
            value={productForm.price}
            onChange={(e) => setProductForm(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
            className="h-10"
          />
          <Input
            type="number"
            placeholder="Qty"
            value={productForm.quantity}
            onChange={(e) => setProductForm(prev => ({ ...prev, quantity: parseInt(e.target.value) }))}
            className="h-10"
          />
        </div>
        <Button onClick={handleAddProduct} className="mt-2 h-10" size="sm">
          <Plus className="w-4 h-4 mr-2" />
          Add Product
        </Button>

        {formData.products && formData.products.length > 0 && (
          <div className="mt-4 space-y-2">
            {formData.products.map((product, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                <span className="text-sm">
                  {product.name} - {product.quantity}x ${product.price.toFixed(2)}
                </span>
                <Button variant="ghost" size="sm" onClick={() => handleRemoveProduct(index)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t pt-4">
        <div className="flex justify-between text-sm">
          <span>Subtotal:</span>
          <span>${formData.subtotal?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>Total:</span>
          <span>${formData.total?.toFixed(2)}</span>
        </div>
      </div>

      <div>
        <Label>Notes (Optional)</Label>
        <Textarea
          value={formData.notes}
          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
          placeholder="Special instructions..."
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-3 sm:space-y-4 p-3 sm:p-4 md:p-6">
      <div className="flex flex-col gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            Orders Management
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage and track all customer orders
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="h-9 sm:h-10 text-xs sm:text-sm">
                <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                Create Order
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] w-[95vw] overflow-y-auto p-4 sm:p-6">
              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg md:text-xl">Create New Order</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">Create a new order for a customer</DialogDescription>
              </DialogHeader>
              <OrderForm />
              <Button onClick={() => handleSubmitOrder(false)} className="w-full h-10 sm:h-11 text-sm sm:text-base">
                Create Order
              </Button>
            </DialogContent>
          </Dialog>
          <Dialog open={isManualDialogOpen} onOpenChange={setIsManualDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="secondary" className="h-9 sm:h-10 text-xs sm:text-sm">
                <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                Manual Order
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] w-[95vw] overflow-y-auto p-4 sm:p-6">
              <DialogHeader>
                <DialogTitle className="text-base sm:text-lg md:text-xl">Add Manual Order</DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">Add a manual order entry</DialogDescription>
              </DialogHeader>
              <OrderForm />
              <Button onClick={() => handleSubmitOrder(true)} className="w-full h-10 sm:h-11 text-sm sm:text-base">
                Add Manual Order
              </Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
          <Input
            placeholder="Search by Order ID, Customer ID, Chat ID, or Product..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 sm:pl-9 h-9 sm:h-10 text-xs sm:text-sm"
          />
        </div>
        <Button onClick={() => fetchOrders()} variant="outline" className="h-9 sm:h-10 text-xs sm:text-sm">
          <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as typeof activeTab)} className="space-y-3 sm:space-y-4">
        <TabsList className="w-full grid grid-cols-3 sm:grid-cols-6 h-auto gap-1 p-1">
          <TabsTrigger value="all" className="text-[10px] sm:text-xs h-8 sm:h-9 px-1 sm:px-3">
            All<span className="ml-1">({statusCounts.all})</span>
          </TabsTrigger>
          <TabsTrigger value="pending" className="text-[10px] sm:text-xs h-8 sm:h-9 px-1 sm:px-3">
            Pending<span className="hidden sm:inline ml-1">({statusCounts.pending})</span>
          </TabsTrigger>
          <TabsTrigger value="processing" className="text-[10px] sm:text-xs h-8 sm:h-9 px-1 sm:px-3">
            Processing<span className="hidden sm:inline ml-1">({statusCounts.processing})</span>
          </TabsTrigger>
          <TabsTrigger value="shipped" className="text-[10px] sm:text-xs h-8 sm:h-9 px-1 sm:px-3">
            Shipped<span className="hidden sm:inline ml-1">({statusCounts.shipped})</span>
          </TabsTrigger>
          <TabsTrigger value="delivered" className="text-[10px] sm:text-xs h-8 sm:h-9 px-1 sm:px-3">
            Delivered<span className="hidden sm:inline ml-1">({statusCounts.delivered})</span>
          </TabsTrigger>
          <TabsTrigger value="cancelled" className="text-[10px] sm:text-xs h-8 sm:h-9 px-1 sm:px-3">
            Cancelled<span className="hidden sm:inline ml-1">({statusCounts.cancelled})</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="py-8 text-center">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                Loading orders...
              </CardContent>
            </Card>
          ) : filteredOrders.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                {searchQuery ? 'No orders match your search.' : 'No orders found. Create your first order to get started.'}
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Desktop Table View - Hidden on Mobile */}
              <Card className="hidden md:block">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="sticky left-0 bg-background z-10">Order ID</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Products</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredOrders.map((order) => (
                          <TableRow 
                            key={order._id} 
                            className="cursor-pointer hover:bg-muted/50"
                            onClick={() => handleViewDetails(order)}
                          >
                            <TableCell className="sticky left-0 bg-background">
                              <div className="font-mono text-xs">{order._id?.slice(-8)}</div>
                              <div className="text-xs text-muted-foreground">{cleanOrderId(order.orderId)}</div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm font-medium">{cleanPhoneNumber(order.customerId)}</div>
                              <div className="text-xs text-muted-foreground">{order.chatId}</div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">{order.products?.length || 0} item(s)</div>
                              <div className="text-xs text-muted-foreground">
                                {order.products?.slice(0, 2).map(p => p.name).join(', ')}
                                {order.products?.length > 2 && '...'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">{order.currency} {order.total.toFixed(2)}</div>
                              <div className="text-xs text-muted-foreground">Subtotal: {order.subtotal.toFixed(2)}</div>
                            </TableCell>
                            <TableCell>
                              <Select
                                value={order.status || 'pending'}
                                onValueChange={(val) => handleStatusChange(order._id!, val as Order['status'])}
                              >
                                <SelectTrigger className="w-32" onClick={(e) => e.stopPropagation()}>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">
                                    <Badge variant="secondary">Pending</Badge>
                                  </SelectItem>
                                  <SelectItem value="processing">
                                    <Badge className="bg-blue-500">Processing</Badge>
                                  </SelectItem>
                                  <SelectItem value="shipped">
                                    <Badge className="bg-purple-500">Shipped</Badge>
                                  </SelectItem>
                                  <SelectItem value="delivered">
                                    <Badge className="bg-green-500">Delivered</Badge>
                                  </SelectItem>
                                  <SelectItem value="cancelled">
                                    <Badge variant="destructive">Cancelled</Badge>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="text-xs">
                              <div>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-'}</div>
                              <div className="text-muted-foreground">
                                {order.createdAt ? new Date(order.createdAt).toLocaleTimeString() : ''}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex gap-1 justify-end">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewDetails(order);
                                  }}
                                >
                                  <Eye className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteOrder(order._id!);
                                  }}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              {/* Mobile Card View - Hidden on Desktop */}
              <div className="md:hidden space-y-2.5 sm:space-y-3">
                {filteredOrders.map((order) => (
                  <Card 
                    key={order._id}
                    className="cursor-pointer hover:shadow-md transition-shadow active:scale-[0.98]"
                    onClick={() => handleViewDetails(order)}
                  >
                    <CardContent className="p-3 sm:p-4 space-y-2.5 sm:space-y-3">
                      {/* Header */}
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-[10px] sm:text-xs text-muted-foreground truncate">
                            {cleanOrderId(order.orderId)}
                          </p>
                          <p className="text-xs sm:text-sm font-semibold mt-0.5 break-all">
                            {cleanPhoneNumber(order.customerId)}
                          </p>
                        </div>
                        <Badge className={`${getStatusColor(order.status)} text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5`}>
                          {order.status || 'pending'}
                        </Badge>
                      </div>

                      {/* Products */}
                      <div className="space-y-1 sm:space-y-1.5">
                        <div className="flex items-center gap-2 text-[10px] sm:text-xs text-muted-foreground">
                          <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span>{order.products?.length || 0} item(s)</span>
                        </div>
                        {order.products?.slice(0, 2).map((product, idx) => (
                          <div key={idx} className="flex justify-between text-[10px] sm:text-xs md:text-sm pl-4 sm:pl-5">
                            <span className="text-muted-foreground truncate flex-1">
                              {product.name}
                            </span>
                            <span className="font-medium whitespace-nowrap ml-2">
                              {product.quantity}x {order.currency} {(product.price || 0).toFixed(2)}
                            </span>
                          </div>
                        ))}
                        {order.products?.length > 2 && (
                          <p className="text-[10px] sm:text-xs text-muted-foreground pl-4 sm:pl-5">
                            +{order.products.length - 2} more
                          </p>
                        )}
                      </div>

                      {/* Footer */}
                      <div className="flex justify-between items-center pt-2 border-t">
                        <div className="text-[10px] sm:text-xs text-muted-foreground">
                          {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '-'}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-base md:text-lg font-bold">
                            {order.currency} {order.total.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2 pt-1.5 sm:pt-2">
                        <Select
                          value={order.status || 'pending'}
                          onValueChange={(val) => handleStatusChange(order._id!, val as Order['status'])}
                        >
                          <SelectTrigger 
                            className="flex-1 h-8 sm:h-9 md:h-10 text-[10px] sm:text-xs"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="processing">Processing</SelectItem>
                            <SelectItem value="shipped">Shipped</SelectItem>
                            <SelectItem value="delivered">Delivered</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 sm:h-9 sm:w-9 md:h-10 md:w-10"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteOrder(order._id!);
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-destructive" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Order Details Dialog */}
      <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] w-[95vw] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg md:text-xl">Order Details</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Complete information about this order</DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-3 sm:space-y-4 md:space-y-6">
              <div className="grid grid-cols-1 gap-2.5 sm:gap-3 md:gap-4">
                <div>
                  <Label className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Order ID</Label>
                  <p className="font-mono text-[10px] sm:text-xs md:text-sm break-all mt-1">{selectedOrder._id}</p>
                </div>
                <div>
                  <Label className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Order Reference</Label>
                  <p className="font-mono text-[10px] sm:text-xs md:text-sm break-all mt-1">{cleanOrderId(selectedOrder.orderId)}</p>
                </div>
                <div>
                  <Label className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Customer</Label>
                  <p className="text-[10px] sm:text-xs md:text-sm break-all mt-1">{cleanPhoneNumber(selectedOrder.customerId)}</p>
                </div>
                <div>
                  <Label className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Chat ID</Label>
                  <p className="text-[10px] sm:text-xs md:text-sm break-all mt-1">{selectedOrder.chatId}</p>
                </div>
                <div>
                  <Label className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Status</Label>
                  <div className="mt-1">
                    <Badge className={`${getStatusColor(selectedOrder.status)} text-xs`}>
                      {selectedOrder.status || 'pending'}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">Order Date</Label>
                  <p className="text-[10px] sm:text-xs md:text-sm mt-1">
                    {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : '-'}
                  </p>
                </div>
              </div>

              <div>
                <Label className="text-sm sm:text-base md:text-lg font-semibold mb-2 sm:mb-3 block">Products</Label>
                <div className="space-y-2">
                  {selectedOrder.products?.map((product, idx) => (
                    <Card key={idx}>
                      <CardContent className="p-2.5 sm:p-3 md:p-4">
                        <div className="flex flex-col gap-2 sm:gap-3">
                          <div className="flex-1">
                            <p className="font-medium text-xs sm:text-sm md:text-base break-words">{product.name}</p>
                            <p className="text-[10px] sm:text-xs md:text-sm text-muted-foreground mt-0.5">
                              ID: {product.productId || product.id}
                            </p>
                            <p className="text-[10px] sm:text-xs md:text-sm mt-1">Quantity: {product.quantity}</p>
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
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="border-t pt-2.5 sm:pt-3 md:pt-4">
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
                <div>
                  <Label className="text-xs md:text-sm text-muted-foreground">Notes</Label>
                  <p className="text-xs md:text-sm mt-1 p-3 bg-muted rounded">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
