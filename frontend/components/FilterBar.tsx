"use client";

import { useState, useRef, useEffect } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export type MenuFilters = {
  availableOnly: boolean;
  vegetarianOnly: boolean;
  glutenFreeOnly: boolean;
  maxPrice: number;
  maxCalories: number;
  sortBy: "name" | "price" | "calories";
  sortDirection: "asc" | "desc";
  excludeAllergens: string[]; // Array of allergen names to exclude
};

type Props = {
  filters: MenuFilters;
  onChange: (next: MenuFilters) => void;
  onClear?: () => void;
};

const DEFAULT_FILTERS: MenuFilters = {
  availableOnly: false,
  vegetarianOnly: false,
  glutenFreeOnly: false,
  maxPrice: 25,
  maxCalories: 800,
  sortBy: "name",
  sortDirection: "asc",
  excludeAllergens: [],
};

// Check if filters have been modified from defaults
function hasActiveFilters(filters: MenuFilters): boolean {
  return (
    filters.availableOnly !== DEFAULT_FILTERS.availableOnly ||
    filters.vegetarianOnly !== DEFAULT_FILTERS.vegetarianOnly ||
    filters.glutenFreeOnly !== DEFAULT_FILTERS.glutenFreeOnly ||
    filters.maxPrice !== DEFAULT_FILTERS.maxPrice ||
    filters.maxCalories !== DEFAULT_FILTERS.maxCalories ||
    filters.sortBy !== DEFAULT_FILTERS.sortBy ||
    filters.sortDirection !== DEFAULT_FILTERS.sortDirection ||
    filters.excludeAllergens.length > 0
  );
}

// Available allergens to filter
const ALLERGEN_OPTIONS = [
  "Dairy",
  "Gluten",
  "Shellfish",
  "Nuts",
  "Eggs",
  "Soy",
  "Spicy",
];

export default function FilterBar({ filters, onChange, onClear }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close popup when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        buttonRef.current &&
        !popupRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  // Close on escape key
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen]);

  const activeFiltersCount = hasActiveFilters(filters);

  return (
    <div className="relative">
      {/* Filter Button */}
      <Button
        ref={buttonRef}
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center gap-2 font-sans text-sm uppercase tracking-wide h-12 px-4 border-border bg-background hover:bg-muted"
      >
        <SlidersHorizontal className="h-5 w-5" />
        <span>Filters</span>
        {activeFiltersCount && (
          <span className="absolute -top-2 -right-2 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
            !
          </span>
        )}
      </Button>

      {/* Popup Overlay */}
      {isOpen && (
        <div
          ref={popupRef}
          className="absolute top-full left-0 mt-2 w-80 sm:w-96 bg-card border border-border rounded-xl shadow-xl z-50 animate-in fade-in slide-in-from-top-2 duration-200"
        >
          {/* Popup Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="font-serif text-lg text-foreground">Filters</h3>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg hover:bg-muted transition-colors"
              aria-label="Close filters"
            >
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>

          {/* Popup Content */}
          <div className="p-4 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Dietary Filters */}
            <div>
              <h4 className="font-sans text-sm font-medium text-foreground mb-3 uppercase tracking-wide">
                Dietary Options
              </h4>
              <div className="flex flex-wrap gap-4">

                {/* Availability Filter */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.availableOnly}
                    onChange={(e) => 
                      onChange({ ...filters, availableOnly: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer accent-primary"
                  />
                <span className="font-sans text-sm text-foreground">Available Only</span>
                </label>


                {/* Vegetarian */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.vegetarianOnly}
                    onChange={(e) =>
                      onChange({ ...filters, vegetarianOnly: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer accent-primary"
                  />
                  <span className="font-sans text-sm text-foreground">Vegetarian</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.glutenFreeOnly}
                    onChange={(e) =>
                      onChange({ ...filters, glutenFreeOnly: e.target.checked })
                    }
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary cursor-pointer accent-primary"
                  />
                  <span className="font-sans text-sm text-foreground">Gluten-free</span>
                </label>
              </div>
            </div>

            {/* Allergen Exclusion Filters */}
            <div>
              <h4 className="font-sans text-sm font-medium text-foreground mb-3 uppercase tracking-wide">
                Exclude Allergens
              </h4>
              <div className="flex flex-wrap gap-3">
                {ALLERGEN_OPTIONS.map((allergen) => {
                  const isExcluded = filters.excludeAllergens.includes(allergen);
                  return (
                    <button
                      key={allergen}
                      onClick={() => {
                        const newExcludeAllergens = isExcluded
                          ? filters.excludeAllergens.filter((a) => a !== allergen)
                          : [...filters.excludeAllergens, allergen];
                        onChange({ ...filters, excludeAllergens: newExcludeAllergens });
                      }}
                      className={`px-3 py-1.5 rounded-full font-sans text-sm border transition-colors ${
                        isExcluded
                          ? "bg-orange-100 text-orange-700 border-orange-300"
                          : "bg-muted text-muted-foreground border-border hover:bg-muted/70"
                      }`}
                    >
                      {allergen}
                    </button>
                  );
                })}
              </div>
              {filters.excludeAllergens.length > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Hiding items that contain: {filters.excludeAllergens.join(", ")}
                </p>
              )}
            </div>

            {/* Max Price Filter */}
            <div>
              <Label htmlFor="maxPrice" className="font-sans text-sm font-medium text-foreground mb-2 uppercase tracking-wide flex items-center justify-between">
                <span>Max Price</span>
                <span className="text-primary font-semibold">£{filters.maxPrice}</span>
              </Label>
              <input
                id="maxPrice"
                type="range"
                min="5"
                max="25"
                step="1"
                value={filters.maxPrice}
                onChange={(e) =>
                  onChange({ ...filters, maxPrice: Number(e.target.value) })
                }
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>£5</span>
                <span>£25</span>
              </div>
            </div>

            {/* Max Calories Filter */}
            <div>
              <Label htmlFor="maxCalories" className="font-sans text-sm font-medium text-foreground mb-2 uppercase tracking-wide flex items-center justify-between">
                <span>Max Calories</span>
                <span className="text-primary font-semibold">{filters.maxCalories} cal</span>
              </Label>
              <input
                id="maxCalories"
                type="range"
                min="200"
                max="800"
                step="50"
                value={filters.maxCalories}
                onChange={(e) =>
                  onChange({ ...filters, maxCalories: Number(e.target.value) })
                }
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>200</span>
                <span>800</span>
              </div>
            </div>

            {/* Sort Options */}
            <div>
              <h4 className="font-sans text-sm font-medium text-foreground mb-3 uppercase tracking-wide">
                Sort By
              </h4>
              <div className="flex flex-col gap-3">
                <select
                  value={filters.sortBy}
                  onChange={(e) =>
                    onChange({ ...filters, sortBy: e.target.value as "name" | "price" | "calories" })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border bg-background font-sans text-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="name">Name</option>
                  <option value="price">Price</option>
                  <option value="calories">Calories</option>
                </select>

                <select
                  value={filters.sortDirection}
                  onChange={(e) =>
                    onChange({ ...filters, sortDirection: e.target.value as "asc" | "desc" })
                  }
                  className="w-full px-4 py-2 rounded-lg border border-border bg-background font-sans text-sm focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                  <option value="asc">Ascending</option>
                  <option value="desc">Descending</option>
                </select>
              </div>
            </div>
          </div>

          {/* Popup Footer */}
          <div className="flex gap-3 p-4 border-t border-border">
            <Button
              className="flex-1 bg-[#39204f] hover:bg-[#39204f]/90 text-white font-sans text-sm uppercase tracking-wide"
              onClick={() => {
                onChange(DEFAULT_FILTERS);
                onClear?.();
              }}
            >
              Reset
            </Button>
            <Button
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-sans text-sm uppercase tracking-wide"
              onClick={() => setIsOpen(false)}
            >
              Apply
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
