"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Minus, AlertTriangle, Package } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useBasket } from "@/contexts/BasketContext";
import { useAuth } from "@/contexts/AuthContext";
import { MenuItem } from "@/types/menu";
import { useState } from "react";
import { incrementStock, updateMenuItemStock } from "@/lib/api";
import { toast } from "sonner";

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

interface MenuItemCardProps {
  item: MenuItem;
  showAddToBasket?: boolean;
  onStockUpdate?: (updatedItem: MenuItem) => void;
}

export function MenuItemCard({ item, showAddToBasket = false, onStockUpdate }: MenuItemCardProps) {
  const { addItem, state, updateQuantity } = useBasket();
  const { isStaff } = useAuth();
  const [isUpdating, setIsUpdating] = useState(false);
  const [localStock, setLocalStock] = useState(item.stock_quantity);
  const [isEditingStock, setIsEditingStock] = useState(false);
  const [stockInputValue, setStockInputValue] = useState("");

  // Find if item is already in basket
  const basketItem = state.items.find(i => i.menuItem.id === item.id);
  const basketQuantity = basketItem?.quantity || 0;

  const handleAddToBasket = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!item.available) return;
    addItem(item);
  };

  const handleBasketIncrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!item.available) return;
    addItem(item);
  };

  const handleBasketDecrease = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (basketQuantity > 0) {
      updateQuantity(item.id, basketQuantity - 1);
    }
  };

  const handleStockChange = async (e: React.MouseEvent, increment: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (isUpdating) return;

    setIsUpdating(true);
    try {
      const updated = await incrementStock(item.id, increment);
      setLocalStock(updated.stock_quantity);
      toast.success(`Stock updated to ${updated.stock_quantity}`);
      if (onStockUpdate) {
        onStockUpdate(updated);
      }
    } catch (error) {
      console.error('Failed to update stock:', error);
      toast.error('Failed to update stock');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStockInputSubmit = async (e: React.FormEvent | React.FocusEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const newValue = parseInt(stockInputValue);
    if (isNaN(newValue) || newValue < 0) {
      toast.error('Please enter a valid number');
      setIsEditingStock(false);
      return;
    }

    setIsUpdating(true);
    try {
      const updated = await updateMenuItemStock(item.id, newValue);
      setLocalStock(updated.stock_quantity);
      toast.success(`Stock set to ${updated.stock_quantity}`);
      if (onStockUpdate) {
        onStockUpdate(updated);
      }
    } catch (error) {
      console.error('Failed to update stock:', error);
      toast.error('Failed to update stock');
    } finally {
      setIsUpdating(false);
      setIsEditingStock(false);
    }
  };

  const handleStockClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setStockInputValue(String(currentStock ?? 0));
    setIsEditingStock(true);
  };

  // Generate tag based on dietary info
  const getTag = () => {
    if (item.is_vegan) return "Vegan";
    if (item.is_vegetarian) return "Vegetarian";
    if (item.is_gluten_free) return "Gluten-Free";
    return null;
  };

  const tag = getTag();

  // Use local stock for staff view, otherwise use item.available
  const currentStock = localStock ?? item.stock_quantity;
  const isAvailable = isStaff ? (currentStock !== undefined ? currentStock > 0 : item.available) : item.available;
  const isLowStock = isStaff && currentStock !== undefined && currentStock > 0 && currentStock <= (item.low_stock_threshold || 5);

  // Stock status badge for staff
  const getStockBadge = () => {
    if (!isStaff || currentStock === undefined) {
      // Customer view
      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          isAvailable
            ? "bg-green-100 text-green-800"
            : "bg-red-100 text-red-800"
        }`}>
          {isAvailable ? "Available" : "Not Available"}
        </span>
      );
    }

    // Staff view - show exact quantity
    if (currentStock === 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <Package className="h-3 w-3" />
          Out of Stock
        </span>
      );
    }

    if (isLowStock) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
          <AlertTriangle className="h-3 w-3" />
          Low: {currentStock} left
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
        <Package className="h-3 w-3" />
        {currentStock} in stock
      </span>
    );
  };

  return (
    <Link href={`/menu/${item.id}`}>
      <Card className={`group overflow-hidden bg-card border-0 shadow-md hover:shadow-xl transition-shadow h-full ${!isAvailable ? 'opacity-75' : ''}`}>
        <div className="relative aspect-square overflow-hidden">

          <Image
            src={getItemImage(item)}
            alt={item.name}
            fill
            className={`object-cover group-hover:scale-105 transition-transform duration-500 ${!isAvailable ? 'grayscale' : ''}`}
          />

          {tag && (
            <span className="absolute top-4 left-4 bg-primary text-primary-foreground font-sans text-xs uppercase tracking-wide px-3 py-1 rounded-full">
              {tag}
            </span>
          )}
          {/* Staff: Stock controls - appear on hover */}
          {isStaff && currentStock !== undefined && (
            <div className="absolute bottom-4 right-4 flex items-center gap-1 bg-background/95 backdrop-blur rounded-full shadow-lg p-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                onClick={(e) => handleStockChange(e, -1)}
                size="icon"
                variant="ghost"
                className="h-8 w-8 rounded-full hover:bg-red-100 hover:text-red-700"
                disabled={isUpdating || currentStock === 0}
                aria-label="Decrease stock"
              >
                <Minus className="h-4 w-4" />
              </Button>
              {isEditingStock ? (
                <form onSubmit={handleStockInputSubmit} className="w-12">
                  <Input
                    type="number"
                    min="0"
                    value={stockInputValue}
                    onChange={(e) => {
                      e.stopPropagation();
                      setStockInputValue(e.target.value);
                    }}
                    onBlur={handleStockInputSubmit}
                    onClick={(e) => e.stopPropagation()}
                    className="h-8 w-12 text-center text-sm p-0 border-0"
                    autoFocus
                  />
                </form>
              ) : (
                <button
                  onClick={handleStockClick}
                  className="w-8 text-center font-medium text-sm hover:bg-muted rounded cursor-text"
                >
                  {isUpdating ? "..." : currentStock}
                </button>
              )}
              <Button
                onClick={(e) => handleStockChange(e, 1)}
                size="icon"
                variant="ghost"
                className="h-8 w-8 rounded-full hover:bg-green-100 hover:text-green-700"
                disabled={isUpdating}
                aria-label="Increase stock"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          )}

        </div>

        <CardContent className="p-6">
          <div className="mb-2">
            {getStockBadge()}
          </div>
          <div className="flex items-start justify-between gap-2 mb-2">

            <h3 className="font-serif text-xl text-card-foreground">
              {item.name}
            </h3>

            <span className="font-serif text-lg font-semibold text-primary whitespace-nowrap">
              £{item.price}
            </span>

          </div>

          <p className="font-sans text-sm text-muted-foreground leading-relaxed mb-3 line-clamp-2">
            {item.description}
          </p>

          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">

            <span>{item.calories} cal</span>
            {item.category_details && (
              <span className="text-primary/70">{item.category_details.name}</span>
            )}
            {item.allergen_details && item.allergen_details.length > 0 && (
              <span>Contains: {item.allergen_details.map(a => a.name).join(", ")}</span>
            )}

          </div>

        </CardContent>

      </Card>
    </Link>
  );
}
