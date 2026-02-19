"use client";

import { AdminOrderCard } from "@/components/order/AdminOrderCard";
import { Order } from "@/types/order";
import { fetchOrders } from "@/lib/api";
import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('active');

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchOrders();
      setOrders(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadOrders, 30000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  const handleOrderUpdate = (updatedOrder: Order) => {
    setOrders(prev =>
      prev.map(order => order.id === updatedOrder.id ? updatedOrder : order)
    );
  };

  const handleOrderRemove = (orderId: number) => {
    setOrders(prev => prev.filter(order => order.id !== orderId));
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'active') {
      return ['pending', 'preparing', 'ready'].includes(order.status);
    } else if (filter === 'completed') {
      return order.status === 'delivered';
    }
    return true;
  });

  if (loading && orders.length === 0) {
    return (
      <>
        <Header />
        <div className="pt-20 min-h-screen">
          <div className="max-w-3xl mx-auto px-6 py-16">
            <h1 className="text-3xl font-serif mb-8">Staff Orders</h1>
            <p className="text-muted-foreground">Loading orders...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="pt-20 min-h-screen">
          <div className="max-w-3xl mx-auto px-6 py-16">
            <h1 className="text-3xl font-serif mb-8">Staff Orders</h1>
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={loadOrders}>Retry</Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="pt-20 min-h-screen">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-serif">Staff Orders</h1>
            <Button variant="outline" size="sm" onClick={loadOrders}>
              Refresh
            </Button>
          </div>

          {/* Filter buttons */}
          <div className="flex gap-2 mb-6">
            <Button
              variant={filter === 'active' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('active')}
            >
              Active
            </Button>
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              All
            </Button>
            <Button
              variant={filter === 'completed' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter('completed')}
            >
              Completed
            </Button>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="text-muted-foreground">No orders to display.</p>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <AdminOrderCard
                  key={order.id}
                  order={order}
                  onOrderUpdate={handleOrderUpdate}
                  onOrderRemove={handleOrderRemove}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
