"use client";

import { Card } from "@/components/ui/card";

interface AdminOrderCardProps {
  orderId: number;
  customerName: string;
  total: number;
  status?: "Pending" | "Completed";
}

export function AdminOrderCard({
  orderId,
  customerName,
  total,
  status = "Pending",
}: AdminOrderCardProps) {
  return (
    <Card className="p-6 flex justify-between items-center">
      <div>
        <p className="font-semibold">Order #{orderId}</p>
        <p className="text-sm text-muted-foreground">{customerName}</p>
      </div>

      <div className="text-right">
        <p className="font-semibold">£{total.toFixed(2)}</p>
        <p className="text-sm text-yellow-600">{status}</p>
      </div>
    </Card>
  );
}
