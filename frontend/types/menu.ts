// Type definitions matching Django REST API models

// Matches Django Category model
export interface Category {
  id: number;
  name: string;
}

// Matches Django Allergen model
export interface Allergen {
  id: number;
  name: string;
}

// Matches Django MenuItem model serialization
// Note: API returns category_details/allergen_details for read operations
export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: string; // DecimalField serializes as string
  category_details: Category | null; // From API read
  category?: number; // For API writes (category ID)
  image: string | null;
  calories: number;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  allergen_details: Allergen[]; // From API read
  allergens?: number[]; // For API writes (allergen IDs)
  available: boolean; // Computed from stock_quantity > 0
  // Staff-only fields (may be undefined for customers)
  stock_quantity?: number;
  low_stock_threshold?: number;
  is_low_stock?: boolean;
}

// For basket functionality
export interface BasketItem {
  menuItem: MenuItem;
  quantity: number;
  customisations?: string[];
}

export interface BasketState {
  items: BasketItem[];
  isOpen: boolean;
}

export type BasketAction =
  | { type: 'ADD_ITEM'; payload: { item: MenuItem; customisations?: string[] } }
  | { type: 'REMOVE_ITEM'; payload: number } // item id
  | { type: 'UPDATE_QUANTITY'; payload: { id: number; quantity: number } }
  | { type: 'CLEAR_BASKET' }
  | { type: 'TOGGLE_DRAWER' }
  | { type: 'OPEN_DRAWER' }
  | { type: 'CLOSE_DRAWER' };
