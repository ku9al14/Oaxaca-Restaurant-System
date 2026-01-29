"use client";

import { useMemo, useState } from "react";
import FilterBar, { MenuFilters } from "../../components/FilterBar";
import { filterMenu, MenuItem } from "../../components/filterMenu";

const MOCK_MENU: MenuItem[] = [
  { id: 1, name: "Veg Burger", calories: 450, allergens: ["gluten"], is_vegetarian: true },
  { id: 2, name: "Chicken Burger", calories: 650, allergens: ["dairy"], is_vegetarian: false },
  { id: 3, name: "Salad Bowl", calories: 300, allergens: [], is_vegetarian: true },
  { id: 4, name: "GF Fries", calories: 320, allergens: [], is_vegetarian: true },
];

export default function FilterDemoPage() {
  const [filters, setFilters] = useState<MenuFilters>({
    vegetarianOnly: false,
    glutenFreeOnly: false,
  });

  const filtered = useMemo(() => filterMenu(MOCK_MENU, filters), [filters]);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-semibold">Filter Demo (Story 4)</h1>
      <p className="mt-2 text-sm text-zinc-600">
        Temporary page to demonstrate filtering logic with mock data. Will be integrated into the real menu page later.
      </p>

      <FilterBar filters={filters} onChange={setFilters} />

      <div className="mt-6 grid gap-3">
        {filtered.length === 0 ? (
          <p className="text-zinc-600">No items match your filters.</p>
        ) : (
          filtered.map((item) => (
            <div key={item.id} className="rounded-xl border p-4">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-medium">{item.name}</h3>
                {item.calories !== undefined && (
                  <span className="text-sm text-zinc-700">{item.calories} cal</span>
                )}
              </div>

              <div className="mt-2 text-sm text-zinc-600">
                Allergens: {item.allergens && item.allergens.length ? item.allergens.join(", ") : "none"}
                {item.is_vegetarian ? " • Vegetarian" : ""}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}

