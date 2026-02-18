"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";

interface OrderItem {
  name: string;
  quantity: number;
}

interface KitchenOrderCardProps {
  orderId: number;
  customerName: string;
  items: OrderItem[];
  createdAt: number;
}

export function KitchenOrderCard({
  orderId,
  customerName,
  items,
  createdAt,
}: KitchenOrderCardProps) {
  const [minutesElapsed, setMinutesElapsed] = useState(
    Math.floor((Date.now() - createdAt) / 60000)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setMinutesElapsed(Math.floor((Date.now() - createdAt) / 60000));
    }, 30000);

    return () => clearInterval(interval);
  }, [createdAt]);

  return (
    <Card className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="font-semibold">Order #{orderId}</p>
          <p className="text-sm text-muted-foreground">
            Customer: {customerName}
          </p>
        </div>

        <div className="text-right">
          <p className="font-bold text-primary">{minutesElapsed} mins ago</p>
          <p className="text-xs text-muted-foreground">
            Service target time: 25 mins
          </p>
        </div>
      </div>

      <div className="border-t pt-3 space-y-1">
        {items.map((item, index) => (
          <p key={index} className="text-sm">
            {item.quantity} × {item.name}
          </p>
        ))}
      </div>
    </Card>
  );
}
