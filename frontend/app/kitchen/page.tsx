"use client";

import { KitchenOrderCard } from "@/components/kitchen/KitchenOrderCard";

export default function KitchenOrdersPage() {
  const fakeOrders = [
    {
      id: 1,
      customerName: "John Doe",
      createdAt: Date.now() - 8 * 60000,
      items: [
        { name: "Cheeseburger", quantity: 2 },
        { name: "Fries", quantity: 1 },
      ],
    },
    {
      id: 2,
      customerName: "Sarah Ahmed",
      createdAt: Date.now() - 17 * 60000,
      items: [{ name: "Tacos", quantity: 3 }],
    },
    {
      id: 3,
      customerName: "Michael Ross",
      createdAt: Date.now() - 28 * 60000,
      items: [
        { name: "Burrito", quantity: 1 },
        { name: "Nachos", quantity: 2 },
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 space-y-6">
      <h1 className="text-3xl font-serif mb-6">Kitchen Orders Dashboard</h1>

      {fakeOrders.map((order) => (
        <KitchenOrderCard
          key={order.id}
          orderId={order.id}
          customerName={order.customerName}
          items={order.items}
          createdAt={order.createdAt}
        />
      ))}
    </div>
  );
}
