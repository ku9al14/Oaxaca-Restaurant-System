"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useBasket } from "@/contexts/BasketContext";
import { MenuItem } from "@/types/menu";
import { useState, useEffect } from "react";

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
  return CATEGORY_IMAGES[item.category?.name] || "/images/food-spread.png";
}

interface MenuItemCardProps {
  item: MenuItem;
  showAddToBasket?: boolean;
}

export function MenuItemCard({ item, showAddToBasket = false }: MenuItemCardProps) {

  const { addItem } = useBasket();

  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem(`availability-${item.id}`);
    if (saved !== null) {
      setAvailable(saved === "true");
    }
  }, [item.id]);

  useEffect(() => {
    localStorage.setItem(`availability-${item.id}`, available.toString());
  }, [available, item.id]);

  const handleAddToBasket = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!available) return;
    addItem(item);
  };

  // Generate tag based on dietary info
  const getTag = () => {
    if (item.is_vegan) return "Vegan";
    if (item.is_vegetarian) return "Vegetarian";
    if (item.is_gluten_free) return "Gluten-Free";
    return null;
  };

  const tag = getTag();

  return (
    <Link href={`/menu/${item.id}`}>
      <Card className="group overflow-hidden bg-card border-0 shadow-md hover:shadow-xl transition-shadow h-full">

        <div className="relative aspect-square overflow-hidden">

          <Image
            src={getItemImage(item)}
            alt={item.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {tag && (
            <span className="absolute top-4 left-4 bg-primary text-primary-foreground font-sans text-xs uppercase tracking-wide px-3 py-1 rounded-full">
              {tag}
            </span>
          )}

          {showAddToBasket && (
            <Button
              onClick={handleAddToBasket}
              disabled={!available}
              size="icon"
              className="absolute bottom-4 right-4 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
              aria-label={`Add ${item.name} to basket`}
            >
              <Plus className="h-5 w-5" />
            </Button>
          )}

        </div>

        <CardContent className="p-6">

          <span className={available ? "text-green-600" : "text-red-600"}>
            {available ? "Available" : "Unavailable"}
          </span>

          <Button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setAvailable(!available);
            }}
            variant="outline"
            className="mt-2 w-full"
          >
            Toggle Availability
          </Button>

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

            {item.category && (
              <span className="text-primary/70">
                {item.category.name}
              </span>
            )}

            {item.allergens && item.allergens.length > 0 && (
              <span>
                Contains: {item.allergens.map(a => a.name).join(", ")}
              </span>
            )}

          </div>

        </CardContent>

      </Card>
    </Link>
  );
}