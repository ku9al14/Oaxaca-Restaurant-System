"use client";

import { useEffect, useMemo, useState, Suspense } from "react";
import Image from "next/image";
import { Search, Loader2 } from "lucide-react";
import FilterBar, { MenuFilters } from "@/components/FilterBar";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MenuItemCard } from "@/components/menu/MenuItemCard";
import { MenuItem } from "@/types/menu";
import { CustomerSuggestionPoller } from "@/components/CustomerSuggestionPoller";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

// Helper function to parse price string to number
const parsePrice = (price: string | undefined): number => {
  if (!price) return 0;
  return parseFloat(price.replace("£", ""));
};

type AvailabilityFilter = "all" | "available" | "unavailable";

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<MenuFilters>({
    availableOnly: false,
    vegetarianOnly: false,
    glutenFreeOnly: false,
    maxPrice: 25,
    maxCalories: 800,
    sortBy: "name",
    sortDirection: "asc",
    excludeAllergens: [],
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>("all");

  // Fetch menu items from API
  useEffect(() => {
    async function loadMenuItems() {
      try {
        setLoading(true);
        setError(null);

        // Get auth token to receive staff-only fields
        const token = localStorage.getItem('auth_token');
        const headers: HeadersInit = {
          'Content-Type': 'application/json',
        };

        if (token) {
          headers['Authorization'] = `Token ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}/menu-items/`, { headers });
        if (!response.ok) {
          throw new Error('Failed to load menu items');
        }
        const data = await response.json();
        // Map retail_price to price for frontend compatibility
        const mapped = data.map((item: any) => ({ ...item, price: item.retail_price ?? item.price }));
        setMenuItems(mapped);
      } catch (err) {
        console.error('Error loading menu items:', err);
        setError('Failed to load menu items. Please try again.');
      } finally {
        setLoading(false);
      }
    }
    loadMenuItems();
  }, []);

  const filteredItems = useMemo(() => {
    let items = [...menuItems];

    // Apply availability feature
    if (filters.availableOnly) {
      items = items.filter((item) => {
        if (typeof (item as any).stock_quantity === "number") {
          return (item as any).stock_quantity > 0;
        }
        return (item as any).available === true;
      });
    }

    // Apply vegetarian filter
    if (filters.vegetarianOnly) {
      items = items.filter((item) => item.is_vegetarian || item.is_vegan);
    }

    // Apply gluten-free filter
    if (filters.glutenFreeOnly) {
      items = items.filter((item) => item.is_gluten_free);
    }

    // Apply allergen exclusion filter
    if (filters.excludeAllergens.length > 0) {
      items = items.filter((item) => {
        // Check if item contains any of the excluded allergens
        return !(item.allergen_details.some((allergen) =>
          filters.excludeAllergens.includes(allergen.name)
        ) ?? false);
      });
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.description?.toLowerCase().includes(query)
      );
    }

    // Apply availability filter
    if (availabilityFilter !== "all") {
      items = items.filter((item) =>
        availabilityFilter === "available" ? item.available : !item.available
      );
    }

    // Apply price filter
    items = items.filter((item) => parsePrice(item.price) <= filters.maxPrice);

    // Apply calories filter
    items = items.filter((item) => (item.calories ?? 0) <= filters.maxCalories);

    // Apply sorting
    items = [...items].sort((a, b) => {
      let comparison = 0;

      switch (filters.sortBy) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "price":
          comparison = parsePrice(a.price) - parsePrice(b.price);
          break;
        case "calories":
          comparison = (a.calories ?? 0) - (b.calories ?? 0);
          break;
      }

      return filters.sortDirection === "asc" ? comparison : -comparison;
    });

    return items;
  }, [filters, searchQuery, menuItems, availabilityFilter]);

  const clearAll = () => {
    setFilters({
      availableOnly: false,
      vegetarianOnly: false,
      glutenFreeOnly: false,
      maxPrice: 25,
      maxCalories: 800,
      sortBy: "name",
      sortDirection: "asc",
      excludeAllergens: [],
    });
    setSearchQuery("");
    setAvailabilityFilter("all");
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-20">
        {/* Hero Section with Background Image - Shorter */}
        <section className="relative py-12 md:py-16 overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0">
            <Image
              src="/images/menu.jpg"
              alt="Menu background"
              fill
              className="object-cover"
              priority
            />
            {/* Purple Overlay - 50% opacity */}
            <div className="absolute inset-0 bg-[#39204f]/50" />
          </div>

          {/* Content */}
          <div className="relative z-10 container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto">
              <span className="font-sans text-primary uppercase tracking-widest text-sm font-medium">
                Our Menu
              </span>
              <h1 className="font-serif text-3xl md:text-5xl text-white mt-4 mb-4 text-balance [text-shadow:_0_0_30px_rgb(0_0_0_/_50%)]">
                Taste the Tradition
              </h1>
              <p className="font-sans text-white/90 leading-relaxed [text-shadow:_0_0_20px_rgb(0_0_0_/_50%)]">
                Discover our carefully crafted menu featuring traditional Mexican recipes
                made with the finest ingredients and authentic spices.
              </p>
            </div>
          </div>
        </section>

        {/* Search and Filter Section */}
        <section className="py-6 bg-background border-b border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <p className="font-sans text-sm text-muted-foreground mb-3">
                {menuItems.length} items • {filteredItems.length} showing
              </p>
              {/* Search Bar and Filter Button Row */}
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    type="text"
                    placeholder="Search menu items..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 h-12 font-sans text-base bg-muted border-border focus:border-primary"
                  />
                </div>

                {/* Filter Button */}
                <FilterBar filters={filters} onChange={setFilters} onClear={() => setSearchQuery("")} />

                {/* Availability Filter */}
                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
                  className="h-12 px-4 rounded-md bg-muted border border-border font-sans text-base"
                >
                  <option value="all">All</option>
                  <option value="available">Available</option>
                  <option value="unavailable">Unavailable</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Menu Grid Section */}
        <section className="py-16 md:py-24 bg-background">
          <div className="container mx-auto px-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                <p className="font-sans text-muted-foreground">Loading menu items...</p>
              </div>
            ) : error ? (
              <div className="text-center py-16">
                <p className="font-sans text-destructive text-lg mb-4">{error}</p>
                <Button
                  variant="outline"
                  onClick={handleRetry}
                  className="font-sans uppercase tracking-wide"
                >
                  Try Again
                </Button>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-16">
                <p className="font-sans text-muted-foreground text-lg mb-4">
                  No items match your current search or filters.
                </p>
                <Button
                  variant="outline"
                  onClick={clearAll}
                  className="font-sans uppercase tracking-wide"
                >
                  Clear All
                </Button>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    showAddToBasket={true}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Suspense fallback={null}>
        <CustomerSuggestionPoller />
      </Suspense>
      <Footer />
    </div>
  );
}
