"use client";

import { createContext, useContext, useReducer, useEffect, ReactNode, useCallback } from 'react';
import { BasketState, BasketAction, BasketItem, MenuItem, Modification } from '@/types/menu';

const STORAGE_KEY = 'grupo34_basket';

const initialState: BasketState = {
  items: [],
  isOpen: false,
};

function basketReducer(state: BasketState, action: BasketAction): BasketState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const{ item, customisations = [], modifications = [] } = action.payload;

      const existingIndex = state.items.findIndex(
        basketItem =>
          basketItem.menuItem.id === item.id &&
          JSON.stringify(basketItem.customisations || []) === JSON.stringify(customisations) &&
          JSON.stringify(basketItem.modifications || []) === JSON.stringify(modifications)
      );

      if (existingIndex >= 0) {
        const newItems = [...state.items];
        newItems[existingIndex] = {
          ...newItems[existingIndex],
          quantity: newItems[existingIndex].quantity + 1
        };
        return { ...state, items: newItems, isOpen: true };
      }

      return {
        ...state,
        items: [
          ...state.items,
          {
            menuItem: item,
            quantity: 1,
            customisations,
            modifications,
          }
        ],
        isOpen: true,
      };
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.menuItem.id !== action.payload),
      };

    case 'UPDATE_QUANTITY': {
      if (action.payload.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter(item => item.menuItem.id !== action.payload.id),
        };
      }

      return {
        ...state,
        items: state.items.map(item =>
          item.menuItem.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        ),
      };
    }

    case 'CLEAR_BASKET':
      return { ...state, items: [] };

    case 'TOGGLE_DRAWER':
      return { ...state, isOpen: !state.isOpen };

    case 'OPEN_DRAWER':
      return { ...state, isOpen: true };

    case 'CLOSE_DRAWER':
      return { ...state, isOpen: false };

    default:
      return state;
  }
}

interface BasketContextValue {
  state: BasketState;
  addItem: (item: MenuItem, customisations?: string[], modifications?: Modification[]) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearBasket: () => void;
  toggleDrawer: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  totalItems: number;
  totalPrice: number;
}

const BasketContext = createContext<BasketContextValue | undefined>(undefined);

export function BasketProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(basketReducer, initialState);

  // Load from localStorage on mount (client-side only)
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items)) {
          parsed.items.forEach((item: BasketItem) => {
            if (item.menuItem && item.quantity > 0) {
              dispatch({ 
                type: 'ADD_ITEM', 
                payload: {
                item: item.menuItem, 
                customisations: item.customisations || [],
                }
              });
              if (item.quantity > 1) {
                dispatch({
                  type: 'UPDATE_QUANTITY',
                  payload: { id: item.menuItem.id, quantity: item.quantity }
                });
              }
            }
          });
          // Close drawer after loading (it opens on ADD_ITEM)
          dispatch({ type: 'CLOSE_DRAWER' });
        }
      } catch (e) {
        console.error('Failed to parse basket from localStorage:', e);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: state.items }));
  }, [state.items]);

  // Memoized actions
  const addItem = useCallback((item: MenuItem, customisations: string[] = [], modifications: Modification[] = []) => {
    dispatch({ type: 'ADD_ITEM', payload: { item, customisations, modifications } });
  }, []);

  const removeItem = useCallback((id: number) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  }, []);

  const updateQuantity = useCallback((id: number, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  }, []);

  const clearBasket = useCallback(() => {
    dispatch({ type: 'CLEAR_BASKET' });
  }, []);

  const toggleDrawer = useCallback(() => {
    dispatch({ type: 'TOGGLE_DRAWER' });
  }, []);

  const openDrawer = useCallback(() => {
    dispatch({ type: 'OPEN_DRAWER' });
  }, []);

  const closeDrawer = useCallback(() => {
    dispatch({ type: 'CLOSE_DRAWER' });
  }, []);

  // Computed values
  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = state.items.reduce(
    (sum, item) => {
      let unitPrice = parseFloat(item.menuItem.price);
      // Add surcharges from 'add' modifications
      if (item.modifications && item.menuItem.ingredient_details) {
        for (const mod of item.modifications) {
          if (mod.action === 'add') {
            const ingredient = item.menuItem.ingredient_details.find(i => i.id === mod.ingredient);
            if (ingredient) {
              unitPrice += parseFloat(ingredient.extra_price);
            }
          }
        }
      }
      return sum + unitPrice * item.quantity;
    },
    0
  );

  const value: BasketContextValue = {
    state,
    addItem,
    removeItem,
    updateQuantity,
    clearBasket,
    toggleDrawer,
    openDrawer,
    closeDrawer,
    totalItems,
    totalPrice,
  };

  return (
    <BasketContext.Provider value={value}>
      {children}
    </BasketContext.Provider>
  );
}

export function useBasket() {
  const context = useContext(BasketContext);
  if (!context) {
    throw new Error('useBasket must be used within a BasketProvider');
  }
  return context;
}
