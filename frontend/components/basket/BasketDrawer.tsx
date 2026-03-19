"use client";

import { useState } from "react";
import { Drawer } from "vaul";
import { Minus, Plus, Trash2, ShoppingBasket, Loader2, Utensils, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/contexts/BasketContext";
import { MenuItem } from "@/types/menu";
import { placeOrder } from "@/lib/api";
import { TableMap } from "./TableMap";

// Map categories to images
const CATEGORY_IMAGES: Record<string, string> = {
  "Drinks": "/images/hero-bowl.png",
  "Starters": "/images/food-spread.png",
  "Tacos": "/images/steak-tacos.png",
  "Burritos": "/images/taco-platter.png",
  "Mains": "/images/steak-tacos.png",
  "Sides": "/images/food-spread.png",
  "Desserts": "/images/hero-bowl.png",
  "Alcohol": "/images/taco-platter.png",
};

// Get image based on category
function getItemImage(item: MenuItem): string {
  if (item.image && !item.image.startsWith("http")) {
    return item.image;
  }
  return CATEGORY_IMAGES[item.category_details?.name ?? ""] || "/images/food-spread.png";
}

export function BasketDrawer() {
  const router = useRouter();
  const {
    state,
    closeDrawer,
    removeItem,
    updateQuantity,
    clearBasket,
    totalPrice,
    totalItems
  } = useBasket();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderType, setOrderType] = useState<"eat-in" | "take-away">("eat-in");
  const [showTableMap, setShowTableMap] = useState(false);

  const handleCheckout = async (selectedTableId?: number) => {
    try {
      const location = orderType === "eat-in" ? "eatin" : "takeaway";

      if (location === "eatin" && !selectedTableId) {
        setShowTableMap(true);
        return;
      }

      setIsSubmitting(true);
      const order = await placeOrder(state.items, location, selectedTableId);
      if (location === 'eatin' && selectedTableId) {
        localStorage.setItem('grupo34_table_number', selectedTableId.toString());
      }
      clearBasket();
      setShowTableMap(false);
      closeDrawer();
      toast.success("Order placed successfully!");
      router.push('/order-confirmation?orderId=' + order.id);
    } catch (error) {
      console.error("Order Checkout Error Details:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to place order";

      // Check if it's a stock availability error
      if (errorMessage.includes('insufficient stock') || errorMessage.includes('not available')) {
        toast.error(errorMessage, {
          description: "Please adjust your order quantities or remove unavailable items.",
          duration: 5000,
        });
      } else {
        toast.error(errorMessage);
        setShowTableMap(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset table map state when drawer closes
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      closeDrawer();
      setTimeout(() => setShowTableMap(false), 300); // Reset after animation
    }
  };

  return (
    <Drawer.Root open={state.isOpen} onOpenChange={handleOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="bg-background flex flex-col rounded-t-[10px] h-[85vh] mt-24 fixed bottom-0 left-0 right-0 z-50 md:left-auto md:right-0 md:top-0 md:bottom-0 md:mt-0 md:w-[400px] md:h-full md:rounded-none md:rounded-l-[10px]">
          <div className="p-4 bg-muted/50 rounded-t-[10px] md:rounded-none md:rounded-tl-[10px]">
            <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted-foreground/20 mb-4 md:hidden" />
            {!showTableMap && (
              <div className="flex items-center justify-between">
                <Drawer.Title className="font-serif text-xl text-foreground flex items-center gap-2">
                  <ShoppingBasket className="h-5 w-5" />
                  Your Basket
                  {totalItems > 0 && (
                    <span className="text-sm font-sans text-muted-foreground">
                      ({totalItems} {totalItems === 1 ? 'item' : 'items'})
                    </span>
                  )}
                </Drawer.Title>
                {state.items.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearBasket}
                    className="text-destructive hover:text-destructive/90 text-xs"
                  >
                    Clear all
                  </Button>
                )}
              </div>
            )}
          </div>

          {showTableMap ? (
            <div className="flex-1 overflow-hidden p-0 h-full">
              <TableMap
                onSelectTable={(tableId) => handleCheckout(tableId)}
                onCancel={() => setShowTableMap(false)}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4">
              {state.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <ShoppingBasket className="h-16 w-16 text-muted-foreground/30 mb-4" />
                  <p className="font-serif text-lg text-foreground mb-2">Your basket is empty</p>
                  <p className="font-sans text-sm text-muted-foreground">
                    Add items from our menu to get started
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {state.items.map((item) => (
                    <div
                      key={item.menuItem.id}
                      className="flex gap-3 p-3 bg-card rounded-lg border border-border"
                    >
                      <div className="relative w-20 h-20 rounded-md overflow-hidden flex-shrink-0">
                        <Image
                          src={getItemImage(item.menuItem)}
                          alt={item.menuItem.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif text-sm text-foreground truncate">
                          {item.menuItem.name}
                        </h4>
                        <p className="font-sans text-primary font-semibold text-sm">
                          £{item.menuItem.price}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity - 1)}
                            className="w-7 h-7 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-sans text-sm w-6 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.menuItem.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-full bg-muted flex items-center justify-center hover:bg-muted/80 transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <button
                          onClick={() => removeItem(item.menuItem.id)}
                          className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <span className="font-sans text-sm font-semibold text-foreground">
                          £{(parseFloat(item.menuItem.price) * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {state.items.length > 0 && !showTableMap && (
            <div className="p-4 border-t border-border bg-card">
              <div className="mb-6">
                <p className="font-sans text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">
                  Order Type
                </p>
                <div className="flex bg-muted/50 p-1 rounded-lg">
                  <button
                    onClick={() => setOrderType("eat-in")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all duration-200 ${orderType === "eat-in"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                      }`}
                  >
                    <Utensils className="w-4 h-4" />
                    Eat In
                  </button>
                  <button
                    onClick={() => setOrderType("take-away")}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all duration-200 ${orderType === "take-away"
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                      }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Take Away
                  </button>
                </div>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="font-sans text-muted-foreground">Total</span>
                <span className="font-serif text-2xl text-foreground font-semibold">
                  £{totalPrice.toFixed(2)}
                </span>
              </div>
              <Button
                onClick={() => handleCheckout()}
                disabled={isSubmitting}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-sans uppercase tracking-wide"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  "Checkout"
                )}
              </Button>
            </div>
          )}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
