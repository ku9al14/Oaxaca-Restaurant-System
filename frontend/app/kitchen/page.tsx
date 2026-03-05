"use client";

import { useState, useEffect } from "react";
import { KitchenOrderCard } from "@/components/kitchen/KitchenOrderCard";
import { fetchOrders } from "@/lib/api";
import { Order } from "@/types/order";
import { Loader2, ChefHat } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";

export default function KitchenOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async () => {
    try {
      setError(null);
      const allOrders = await fetchOrders();
      // Filter for only "preparing" status orders
      const preparingOrders = allOrders.filter(
        (order) => order.status === "preparing"
      );
      setOrders(preparingOrders);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch orders");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();

    // Auto-refresh every 30 seconds
    const interval = setInterval(loadOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleOrderUpdate = (updatedOrder: Order) => {
    // If order status changed to 'ready', remove it from kitchen view
    if (updatedOrder.status === "ready") {
      setOrders((prev) => prev.filter((o) => o.id !== updatedOrder.id));
    } else {
      // Update the order in the list
      setOrders((prev) =>
        prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
      );
    }
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="pt-20 min-h-screen">
          <div className="max-w-6xl mx-auto px-6 py-16 flex flex-col items-center justify-center min-h-[50vh]">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Loading kitchen orders...</p>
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
          <div className="max-w-6xl mx-auto px-6 py-16">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
              <p className="text-red-800 font-medium mb-2">
                Failed to load orders
              </p>
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <button
                onClick={loadOrders}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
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
        <div className="max-w-6xl mx-auto px-6 py-16 space-y-6">
          <div className="flex items-center gap-3 mb-8">
            <ChefHat className="h-10 w-10 text-primary" />
            <div>
              <h1 className="text-3xl font-serif">Kitchen Orders Dashboard</h1>
              <p className="text-sm text-muted-foreground mt-1">
                {orders.length} order{orders.length !== 1 ? "s" : ""} being
                prepared
              </p>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="bg-muted/20 border border-muted rounded-lg p-12 text-center">
              <ChefHat className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg font-medium text-foreground mb-2">
                No orders in the kitchen
              </p>
              <p className="text-sm text-muted-foreground">
                New orders will appear here automatically
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {orders.map((order) => (
                <KitchenOrderCard
                  key={order.id}
                  order={order}
                  onOrderUpdate={handleOrderUpdate}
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
