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

// Matches Django MenuItem model with depth=1 serialization
export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: string; // DecimalField serializes as string
  category: Category;
  image: string | null;
  calories: number;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  allergens: Allergen[];
}

// For basket functionality
export interface BasketItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface BasketState {
  items: BasketItem[];
  isOpen: boolean;
}

export type BasketAction =
  | { type: 'ADD_ITEM'; payload: MenuItem }
  | { type: 'REMOVE_ITEM'; payload: number } // item id
  | { type: 'UPDATE_QUANTITY'; payload: { id: number; quantity: number } }
  | { type: 'CLEAR_BASKET' }
  | { type: 'TOGGLE_DRAWER' }
  | { type: 'OPEN_DRAWER' }
  | { type: 'CLOSE_DRAWER' };
