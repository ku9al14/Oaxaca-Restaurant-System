"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Order } from "@/types/order";
import { bumpOrder } from "@/lib/api";
import { formatDuration } from "@/lib/utils";
import { differenceInSeconds } from "date-fns";
import { toast } from "sonner";
import { CheckCircle, AlertTriangle, Clock } from "lucide-react";

interface KitchenOrderCardProps {
  order: Order;
  onOrderUpdate?: (updatedOrder: Order) => void;
}

export function KitchenOrderCard({ order, onOrderUpdate }: KitchenOrderCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [duration, setDuration] = useState<string>("");
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const updateTime = () => {
      const seconds = differenceInSeconds(new Date(), new Date(order.created_at));
      setElapsed(seconds);
      setDuration(formatDuration(seconds));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, [order.created_at]);

  const handleMarkReady = async () => {
    setIsLoading(true);
    try {
      const updated = await bumpOrder(order.id);
      toast.success(`Order #${order.id} marked as ready - notifying wait staff`);
      onOrderUpdate?.(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to mark order ready');
    } finally {
      setIsLoading(false);
    }
  };

  // Target time: 25 minutes (1500 seconds)
  const targetTime = 1500;
  const isOverTime = elapsed > targetTime;
  const isNearTarget = elapsed > targetTime * 0.8 && elapsed <= targetTime;

  // Progress bar percentage (capped at 100%)
  const progress = Math.min((elapsed / targetTime) * 100, 100);

  return (
    <Card className={`p-6 space-y-4 border-2 transition-all ${isOverTime ? 'border-red-400 bg-red-50' :
      isNearTarget ? 'border-orange-400 bg-orange-50' :
        'border-blue-200 bg-blue-50'
      }`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-semibold text-lg">Order #{order.id}</p>
            {order.username && (
              <span className="text-xs text-muted-foreground">({order.username})</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground font-medium">
            {order.location === 'takeaway' || (!order.table && !order.table_details) ? 'Takeaway' : `Table ${order.table_details?.number || order.table}`}
          </p>
          <div className="flex items-center gap-1.5 mt-1">
            <Clock className="h-4 w-4" />
            <p className={`text-sm font-medium ${isOverTime ? 'text-red-700' :
              isNearTarget ? 'text-orange-700' :
                'text-blue-700'
              }`}>
              {duration}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="font-semibold text-lg">£{order.total_price}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(order.created_at).toLocaleTimeString()}
          </p>
          {isOverTime && (
            <div className="flex items-center gap-1 text-red-600 mt-1">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs font-medium">Overdue!</span>
            </div>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between items-center text-xs text-muted-foreground">
          <span>Prep Progress</span>
          <span>Target: 25 min</span>
        </div>
        <div className="w-full bg-background rounded-full h-2 overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ${isOverTime ? 'bg-red-600' :
              isNearTarget ? 'bg-orange-500' :
                'bg-blue-600'
              }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Order items */}
      <div className="border-t pt-3 space-y-2 bg-background rounded-lg p-3">
        <p className="text-sm font-medium">Order Items:</p>
        {order.items.map((item) => (
          <div key={item.id} className="space-y-0.5">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{item.quantity} × {item.menu_item.name}</span>
              {item.menu_item.allergen_details && item.menu_item.allergen_details.length > 0 && (
                <span className="text-xs text-orange-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  {item.menu_item.allergen_details.map(a => a.name).join(", ")}
                </span>
              )}
            </div>
            {item.customisations && (
              <p className="text-xs text-purple-700 bg-purple-50 rounded px-2 py-0.5 inline-block">
                {item.customisations}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Mark Ready Button */}
      <Button
        onClick={handleMarkReady}
        disabled={isLoading}
        className="w-full bg-green-600 hover:bg-green-700 text-white"
        size="lg"
      >
        {isLoading ? (
          "Updating..."
        ) : (
          <>
            <CheckCircle className="h-5 w-5 mr-2" />
            Mark Order Ready for Delivery
          </>
        )}
      </Button>
    </Card>
  );
}
