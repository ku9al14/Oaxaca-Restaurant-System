"use client";

import { ShoppingBasket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/contexts/BasketContext";

export function BasketButton() {
  const { totalItems, toggleDrawer } = useBasket();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleDrawer}
      className="relative text-foreground hover:text-primary"
      aria-label="Shopping basket"
    >
      <ShoppingBasket className="h-5 w-5" />
      {totalItems > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-medium">
          {totalItems > 9 ? '9+' : totalItems}
        </span>
      )}
    </Button>
  );
}
