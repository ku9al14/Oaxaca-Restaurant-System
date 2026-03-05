"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Order } from "@/types/order";
import { confirmOrder, bumpOrder, deliverOrder, cancelOrder } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import { formatDuration } from "@/lib/utils";
import { differenceInSeconds } from "date-fns";
import { toast } from "sonner";
import { Clock, CheckCircle, CheckCircle2, XCircle, ChefHat, Truck, CreditCard } from "lucide-react";

interface AdminOrderCardProps {
  order: Order;
  onOrderUpdate?: (updatedOrder: Order) => void;
  onOrderRemove?: (orderId: number) => void;
}

export function AdminOrderCard({ order, onOrderUpdate, onOrderRemove }: AdminOrderCardProps) {
  const { isKitchen, isWaiter, isManager, isAdmin, isStaff } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [duration, setDuration] = useState<string>("");

  // Determine if user can perform each action
  const canConfirm = isWaiter || isKitchen || isManager || isAdmin;
  const canBump = isKitchen || isManager || isAdmin;
  const canDeliver = isWaiter || isManager || isAdmin;
  const canCancel = isWaiter || isKitchen || isManager || isAdmin;

  // Debug: Log role info
  console.log('AdminOrderCard roles:', { isKitchen, isWaiter, isManager, isAdmin, isStaff, canBump, orderStatus: order.status });

  useEffect(() => {
    const updateTime = () => {
      const seconds = differenceInSeconds(new Date(), new Date(order.created_at));
      setDuration(formatDuration(seconds));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, [order.created_at]);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      const updated = await confirmOrder(order.id);
      toast.success(`Order #${order.id} confirmed - sent to kitchen`);
      onOrderUpdate?.(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to confirm order');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBump = async () => {
    setIsLoading(true);
    try {
      const updated = await bumpOrder(order.id);
      toast.success(`Order #${order.id} is ready for delivery`);
      onOrderUpdate?.(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to mark order ready');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeliver = async () => {
    setIsLoading(true);
    try {
      const updated = await deliverOrder(order.id);
      toast.success(`Order #${order.id} delivered to table ${order.table_details?.number || order.table || 'Takeaway'}`);
      onOrderUpdate?.(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to deliver order');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = async () => {
    setIsLoading(true);
    try {
      await cancelOrder(order.id);
      toast.success(`Order #${order.id} cancelled - stock restored`);
      onOrderRemove?.(order.id);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to cancel order');
    } finally {
      setIsLoading(false);
    }
  };

  const statusConfig = {
    pending: {
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-200",
      icon: Clock,
      label: "Pending Confirmation",
    },
    preparing: {
      color: "text-blue-600",
      bg: "bg-blue-50",
      border: "border-blue-200",
      icon: ChefHat,
      label: "Being Prepared",
    },
    ready: {
      color: "text-green-600",
      bg: "bg-green-50",
      border: "border-green-200",
      icon: CheckCircle,
      label: "Ready for Delivery",
    },
    delivered: {
      color: "text-gray-600",
      bg: "bg-gray-50",
      border: "border-gray-200",
      icon: Truck,
      label: "Delivered",
    },
  }[order.status] || { color: "text-gray-600", bg: "bg-gray-50", border: "border-gray-200", icon: Clock, label: order.status };

  const StatusIcon = statusConfig.icon;

  return (
    <Card className={`p-6 border-2 ${statusConfig.border} ${statusConfig.bg} transition-all`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-serif font-semibold text-lg">Order #{order.id}</p>
            {order.status !== 'delivered' && (
              <span className="text-xs font-mono font-medium px-2 py-0.5 rounded-md bg-background text-foreground border">
                {duration}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            {order.location === 'takeaway' || (!order.table && !order.table_details) ? 'Takeaway' : `Table ${order.table_details?.number || order.table}`}
            {order.username && <span className="ml-2 font-normal">({order.username})</span>}
          </p>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <div className={`flex items-center gap-1.5 text-sm font-medium ${statusConfig.color}`}>
              <StatusIcon className="h-4 w-4" />
              <span>{statusConfig.label}</span>
            </div>
            {order.has_paid && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="h-3 w-3" />
                Paid
              </span>
            )}
            {order.status === 'delivered' && order.location === 'eatin' && !order.has_paid && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full animate-pulse">
                <CreditCard className="h-3 w-3" />
                Awaiting Payment
              </span>
            )}
          </div>
        </div>

        <div className="text-right">
          <p className="font-semibold text-lg">£{order.total_price}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(order.created_at).toLocaleTimeString()}
          </p>
        </div>
      </div>

      {/* Items */}
      <div className="mb-4 p-3 bg-background rounded-lg">
        <p className="text-sm font-medium mb-2">Items:</p>
        <ul className="text-sm text-muted-foreground space-y-1">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>{item.quantity}x {item.menu_item.name}</span>
              <span className="text-xs">£{(parseFloat(item.menu_item.price) * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 flex-wrap">
        {/* Confirm button - for pending orders */}
        {order.status === 'pending' && canConfirm && (
          <Button
            onClick={handleConfirm}
            disabled={isLoading}
            className="flex-1 bg-blue-600 hover:bg-blue-700"
            size="sm"
          >
            <ChefHat className="h-4 w-4 mr-1" />
            {isLoading ? 'Sending...' : 'Send to Kitchen'}
          </Button>
        )}

        {/* Bump button - for preparing orders (kitchen only) */}
        {order.status === 'preparing' && canBump && (
          <Button
            onClick={handleBump}
            disabled={isLoading}
            className="flex-1 bg-green-600 hover:bg-green-700"
            size="sm"
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            {isLoading ? 'Updating...' : 'Mark Ready'}
          </Button>
        )}

        {/* Deliver button - for ready orders (waiters only) */}
        {order.status === 'ready' && canDeliver && (
          <Button
            onClick={handleDeliver}
            disabled={isLoading}
            className="flex-1 bg-primary hover:bg-primary/90"
            size="sm"
          >
            <Truck className="h-4 w-4 mr-1" />
            {isLoading ? 'Updating...' : 'Mark Delivered'}
          </Button>
        )}

        {/* Debug: Show why button doesn't appear */}
        {order.status === 'ready' && !canDeliver && (
          <div className="text-xs text-red-600 p-2 bg-red-50 rounded">
            Debug: Status is ready but canDeliver is false. isWaiter={isWaiter ? 'true' : 'false'}, isManager={isManager ? 'true' : 'false'}, isAdmin={isAdmin ? 'true' : 'false'}
          </div>
        )}

        {/* Cancel button - for pending/preparing orders */}
        {(order.status === 'pending' || order.status === 'preparing') && canCancel && (
          <Button
            onClick={handleCancel}
            disabled={isLoading}
            variant="outline"
            className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
            size="sm"
          >
            <XCircle className="h-4 w-4 mr-1" />
            Cancel
          </Button>
        )}
      </div>
    </Card>
  );
}
