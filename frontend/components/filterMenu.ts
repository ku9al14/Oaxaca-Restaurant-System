export type MenuItem = {
  id: number;
  name: string;
  calories?: number;
  allergens?: string[]; // e.g. ["gluten", "dairy"]
  is_vegetarian?: boolean;
  description?: string;
  price?: string;
  image?: string;
  tag?: string | null;

  available?: boolean;
  stock_quantity?: boolean;
};


export type MenuFilters = {
  vegetarianOnly: boolean;
  glutenFreeOnly: boolean;

  availableOnly: boolean;
};

function containsGluten(allergens: string[] | undefined) {
  if (!allergens) return false;
  return allergens.some((a) => a.toLowerCase().includes("gluten"));
}

function isItemAvailable(item: MenuItem) {
  if (typeof item.stock_quantity_quantity === "number") return item.stock_quantity > 0;

  return itemm.available !== false;
}

export function filterMenu(items: MenuItem[], filters: MenuFilters) {
  return items.filter((item) => {
    if (filters.availableOnly && !isItemAvailable(item)) return false;
    if (filters.vegetarianOnly && !item.is_vegetarian) return false;
    if (filters.glutenFreeOnly && containsGluten(item.allergens)) return false;
    return true;
  });
}

