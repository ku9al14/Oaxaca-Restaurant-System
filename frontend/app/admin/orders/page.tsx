"use client";

import { AdminOrderCard } from "@/components/order/AdminOrderCard";

export default function AdminOrdersPage() {
  const fakeOrders = [
    { id: 1, name: "John Doe", total: 24.99 },
    { id: 2, name: "Jenny Smith", total: 18.5 },
    { id: 3, name: "Mikey Ross", total: 32.1 },
    { id: 4, name: "Bruce Banner", total: 19.5 },
    { id: 5, name: "Elizabeth Williams", total: 22.9 },
  ];

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-serif mb-8">Admin Orders</h1>

      <div className="space-y-4">
        {fakeOrders.map((order) => (
          <AdminOrderCard
            key={order.id}
            orderId={order.id}
            customerName={order.name}
            total={order.total}
          />
        ))}
      </div>
    </div>
  );
}
