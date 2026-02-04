import { MenuItem, Category, Allergen } from '@/types/menu';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export async function fetchMenuItems(): Promise<MenuItem[]> {
  const response = await fetch(`${API_BASE_URL}/menu-items/`, {
    next: { revalidate: 60 }, // Cache for 60 seconds
  });

  if (!response.ok) {
    throw new Error('Failed to fetch menu items');
  }

  return response.json();
}

export async function fetchMenuItem(id: number): Promise<MenuItem> {
  const response = await fetch(`${API_BASE_URL}/menu-items/${id}/`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch menu item');
  }

  return response.json();
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/categories/`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch categories');
  }

  return response.json();
}

export async function fetchAllergens(): Promise<Allergen[]> {
  const response = await fetch(`${API_BASE_URL}/allergens/`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch allergens');
  }

  return response.json();
}
