"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Order } from "@/types/order";
import { updateOrderStatus } from "@/lib/api";
import { useState, useEffect } from "react";
import { formatDuration } from "@/lib/utils";
import { differenceInSeconds } from "date-fns";

interface AdminOrderCardProps {
  order: Order;
  onOrderUpdate?: (updatedOrder: Order) => void;
}

export function AdminOrderCard({ order, onOrderUpdate }: AdminOrderCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duration, setDuration] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const seconds = differenceInSeconds(new Date(), new Date(order.created_at));
      setDuration(formatDuration(seconds));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000); // Update every second

    return () => clearInterval(interval);
  }, [order.created_at]);

  const handleMarkReady = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await updateOrderStatus(order.id, 'ready');
      onOrderUpdate?.(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkDelivered = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const updated = await updateOrderStatus(order.id, 'delivered');
      onOrderUpdate?.(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update order');
    } finally {
      setIsLoading(false);
    }
  };

  const statusColor = {
    pending: "text-amber-600",
    ready: "text-green-600",
    delivered: "text-gray-600",
  }[order.status];

  return (
    <Card className="p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-serif font-semibold text-lg">Order #{order.id}</p>
            {order.status !== 'delivered' && (
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground">
                {duration}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Table {order.table_number}
          </p>
          <p className={`text-sm font-medium ${statusColor} mt-1 capitalize`}>
            {order.status}
          </p>
        </div>

        <div className="text-right">
          <p className="font-semibold text-lg">£{order.total_price}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(order.created_at).toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="mb-4">
        <p className="text-sm font-medium mb-2">Items:</p>
        <ul className="text-sm text-muted-foreground space-y-1">
          {order.items.map((item) => (
            <li key={item.id}>
              {item.quantity}x {item.menu_item.name}
            </li>
          ))}
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2">
        {order.status === 'pending' && (
          <Button
            onClick={handleMarkReady}
            disabled={isLoading}
            className="flex-1"
            size="sm"
          >
            {isLoading ? 'Updating...' : 'Mark Ready'}
          </Button>
        )}
        {order.status === 'ready' && (
          <Button
            onClick={handleMarkDelivered}
            disabled={isLoading}
            className="flex-1"
            size="sm"
          >
            {isLoading ? 'Updating...' : 'Mark Delivered'}
          </Button>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 mt-2">{error}</p>
      )}
    </Card>
  );
}
