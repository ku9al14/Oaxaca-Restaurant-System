"use client";

import { ShoppingBasket, Check, Plus, Minus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/contexts/BasketContext";
import { MenuItem, Modification } from "@/types/menu";

interface AddToBasketButtonProps {
  item: MenuItem;
  customisations?: string[];
  modifications?: Modification[];
}

export function AddToBasketButton({
  item,
  customisations = [],
  modifications = [],
}: AddToBasketButtonProps) {
  const { addItem, state, updateQuantity } = useBasket();
  const [added, setAdded] = useState(false);

  // Find if item is already in basket
  const basketItem = state.items.find(i => i.menuItem.id === item.id);
  const currentQuantity = basketItem?.quantity || 0;

  // Calculate unit price including modification surcharges
  let unitPrice = parseFloat(item.price);
  for (const mod of modifications) {
    if (mod.action === 'add') {
      const ingredient = item.ingredient_details?.find(i => i.id === mod.ingredient);
      if (ingredient) unitPrice += parseFloat(ingredient.extra_price);
    }
  }

  const handleAddClick = () => {
    addItem(item, customisations, modifications);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleIncrease = () => {
    addItem(item, customisations, modifications);
  };

  const handleDecrease = () => {
    if (currentQuantity > 0) {
      updateQuantity(item.id, currentQuantity - 1);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      {customisations.length > 0 && (
        <div className="text-sm text-muted-foreground">
          Customisations: {customisations.join(", ")}
          </div>
      )}
      {currentQuantity > 0 ? (
        <>
          {/* Quantity Controls */}
          <div className="flex items-center gap-4 bg-muted rounded-full px-2 py-1">
            <button
              onClick={handleDecrease}
              className="w-10 h-10 rounded-full bg-background flex items-center justify-center hover:bg-card transition-colors shadow-sm"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="font-sans text-lg font-semibold w-8 text-center">
              {currentQuantity}
            </span>
            <button
              onClick={handleIncrease}
              className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          {/* Item Total */}
          <div className="flex items-center gap-2 font-sans text-muted-foreground">
            <span>Item total:</span>
            <span className="font-serif text-xl font-semibold text-foreground">
              £{(unitPrice * currentQuantity).toFixed(2)}
            </span>
          </div>
        </>
      ) : (
        <Button
          onClick={handleAddClick}
          size="lg"
          className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-sans uppercase tracking-wide text-base py-6 px-8"
        >
          {added ? (
            <>
              <Check className="h-5 w-5 mr-2" />
              Added to Basket
            </>
          ) : (
            <>
              <ShoppingBasket className="h-5 w-5 mr-2" />
              Add to Basket
            </>
          )}
        </Button>
      )}
    </div>
  );
}
