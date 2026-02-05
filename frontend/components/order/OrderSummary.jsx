"use client";

import { Card } from "@/components/ui/card";
import { useBasket } from "@/contexts/BasketContext";

export function OrderSummary() {
  const { state, totalPrice } = useBasket();
  const items = state.items;

  if (items.length === 0) {
    return (
      <Card className="p-6 text-center text-muted-foreground">
        Your basket is empty.
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold mb-4">Order summary</h2>

      <ul className="space-y-2">
        {items.map((item) => {
          const lineTotal =
            parseFloat(item.menuItem.price) * item.quantity;

          return (
            <li
              key={item.menuItem.id}
              className="flex justify-between text-sm"
            >
              <span>
                {item.menuItem.name} × {item.quantity}
              </span>
              <span>£{lineTotal.toFixed(2)}</span>
            </li>
          );
        })}
      </ul>

      <div className="border-t mt-4 pt-4 flex justify-between font-semibold">
        <span>Total</span>
        <span>£{totalPrice.toFixed(2)}</span>
      </div>
    </Card>
  );
}