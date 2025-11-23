import { useState, useEffect } from 'react';
import { orderService, Order } from '@/services/orderService';
import { toast } from 'sonner';

export const useOrders = (clientId: string) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async (customerId?: string) => {
    if (!clientId) return;
    
    try {
      setLoading(true);
      const data = await orderService.getOrders(clientId, customerId);
      console.log('Orders fetched in hook:', data, 'Is array?', Array.isArray(data));
      
      // Ensure we always set an array
      if (Array.isArray(data)) {
        setOrders(data);
      } else {
        console.warn('Received non-array data, setting empty array');
        setOrders([]);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setOrders([]); // Set empty array on error
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const createOrder = async (orderData: Omit<Order, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newOrder = await orderService.createOrder(clientId, orderData);
      setOrders(prev => [newOrder, ...prev]);
      toast.success('Order created successfully');
      return newOrder;
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Failed to create order');
      throw error;
    }
  };

  const addManualOrder = async (orderData: Omit<Order, '_id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const newOrder = await orderService.addManualOrder(clientId, orderData);
      setOrders(prev => [newOrder, ...prev]);
      toast.success('Manual order added successfully');
      return newOrder;
    } catch (error) {
      console.error('Error adding manual order:', error);
      toast.error('Failed to add manual order');
      throw error;
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    // Optimistic update
    setOrders(prev => prev.map(order => 
      order._id === orderId ? { ...order, status } : order
    ));

    try {
      const updatedOrder = await orderService.updateOrderStatus(clientId, orderId, status);
      setOrders(prev => prev.map(order => order._id === orderId ? updatedOrder : order));
      return updatedOrder;
    } catch (error) {
      console.error('Error updating order status:', error);
      // Revert optimistic update on error
      fetchOrders();
      toast.error('Failed to update order status');
      throw error;
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      await orderService.deleteOrder(clientId, orderId);
      setOrders(prev => prev.filter(order => order._id !== orderId));
      toast.success('Order deleted successfully');
    } catch (error) {
      console.error('Error deleting order:', error);
      toast.error('Failed to delete order');
      throw error;
    }
  };

  useEffect(() => {
    if (clientId) {
      fetchOrders();
    }
  }, [clientId]);

  return {
    orders,
    loading,
    fetchOrders,
    createOrder,
    addManualOrder,
    updateOrderStatus,
    deleteOrder,
  };
};
