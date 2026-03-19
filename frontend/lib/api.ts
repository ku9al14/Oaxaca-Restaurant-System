import { MenuItem, Category, Allergen, BasketItem } from '@/types/menu';
import { Table } from '@/types/table';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

// Map retail_price from backend to price used by frontend
function mapMenuItem(item: any): MenuItem {
  return { ...item, price: item.retail_price ?? item.price };
}

export async function fetchMenuItems(): Promise<MenuItem[]> {
  const response = await fetch(`${API_BASE_URL}/menu-items/`, {
    next: { revalidate: 60 }, // Cache for 60 seconds
  });

  if (!response.ok) {
    throw new Error('Failed to fetch menu items');
  }

  const data = await response.json();
  return data.map(mapMenuItem);
}

export async function fetchMenuItem(id: number): Promise<MenuItem> {
  const response = await fetch(`${API_BASE_URL}/menu-items/${id}/`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch menu item');
  }

  const data = await response.json();
  return mapMenuItem(data);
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

export async function fetchWaiters(): Promise<any[]> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/users/?role=foh`, {
    headers: {
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    throw new Error('Failed to fetch waiters');
  }

  return response.json();
}

export async function assignWaiterToTable(tableId: number, waiterId: number | null): Promise<Table> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/tables/${tableId}/assign-waiter/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({ waiter_id: waiterId })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to update table assignment');
  }

  return response.json();
}

export async function fetchTables(): Promise<Table[]> {
  const token = localStorage.getItem('auth_token');

  const headers: HeadersInit = {};
  if (token && token !== 'guest_demo_token') {
    headers['Authorization'] = `Token ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}/tables/`, {
    headers,
    next: { revalidate: 10 },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch tables');
  }

  return response.json();
}

export async function fetchPublicSuggestions(tableId: number): Promise<{ id: number, current_suggestions: string }> {
  // Unauthenticated lightweight polling endpoint
  const response = await fetch(`${API_BASE_URL}/tables/${tableId}/public-suggestions/`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch public suggestions');
  }

  return response.json();
}

export async function getPublicTableId(tableNumber: number): Promise<number | null> {
  const response = await fetch(`${API_BASE_URL}/tables/public-table-id/${tableNumber}/`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.id;
}

export async function placeOrder(items: BasketItem[], location: 'eatin' | 'takeaway', table_number?: number): Promise<{ id: number }> {
  const token = localStorage.getItem('auth_token');

  // If guest/demo user
  if (token === 'guest_demo_token') {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { id: Date.now() }; // Fake ID for demo
  }

  if (!token) {
    throw new Error('Not authenticated');
  }

  const orderItems = items.map(item => ({
    menu_item_id: item.menuItem.id,
    quantity: item.quantity,
    customisations: item.customisations?.join(', ') || '',
    modifications: item.modifications || [],
  }));

  const payload: any = {
    location: location,
    items: orderItems,
  };

  if (location === 'eatin') {
    if (!table_number) {
      throw new Error('Please select a table');
    }
    payload.table = table_number;
  }

  const response = await fetch(`${API_BASE_URL}/orders/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    let errorData;
    const contentType = response.headers.get("content-type");

    if (contentType && contentType.includes("application/json")) {
      errorData = await response.json();
    } else {
      // If not JSON, get text
      const text = await response.text();
      errorData = { detail: text || `HTTP ${response.status}: ${response.statusText}` };
    }

    console.error('Order API error:', errorData);
    console.error('Response status:', response.status);

    // Handle validation errors which come as an object
    // Django REST Framework returns errors shaped like: {"field_name": ["Error string"]}
    let errorMessage = 'Failed to place order';

    if (errorData.detail) {
      errorMessage = errorData.detail;
    } else if (errorData.error) {
      errorMessage = errorData.error;
    } else if (typeof errorData === 'object' && errorData !== null) {
      // Find the first error string in the dictionary
      const firstKey = Object.keys(errorData)[0];
      if (firstKey) {
        const firstError = errorData[firstKey];
        errorMessage = Array.isArray(firstError) ? firstError[0] : firstError;
      }
    } else if (typeof errorData === 'string') {
      errorMessage = errorData;
    }

    throw new Error(errorMessage);
  }

  return response.json();
}

export async function fetchOrders(): Promise<import('@/types/order').Order[]> {
  const token = localStorage.getItem('auth_token');

  // If guest/demo user
  if (token === 'guest_demo_token') {
    return []; // No orders for guest
  }

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/orders/`, {
    headers: {
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    throw new Error('Failed to fetch orders');
  }

  return response.json();
}

export async function updateOrderStatus(orderId: number, status: import('@/types/order').OrderStatus): Promise<import('@/types/order').Order> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({ status })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to update order status');
  }

  return response.json();
}

// Confirm order (pending -> preparing)
export async function confirmOrder(orderId: number): Promise<import('@/types/order').Order> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/confirm/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to confirm order');
  }

  return response.json();
}

// Bump order (preparing -> ready) - Kitchen marks order ready
export async function bumpOrder(orderId: number): Promise<import('@/types/order').Order> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/bump/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to mark order ready');
  }

  return response.json();
}

// Deliver order (ready -> delivered) - Waiter delivers order
export async function deliverOrder(orderId: number): Promise<import('@/types/order').Order> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/deliver/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to deliver order');
  }

  return response.json();
}

// Cancel order and restore stock
export async function cancelOrder(orderId: number): Promise<{ message: string }> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/cancel/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to cancel order');
  }

  return response.json();
}

// Update menu item stock
export async function updateMenuItemStock(itemId: number, quantity: number): Promise<import('@/types/menu').MenuItem> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/menu-items/${itemId}/update-stock/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({ quantity })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to update stock');
  }

  return response.json();
}

// Increment/decrement menu item stock
export async function incrementStock(itemId: number, increment: number): Promise<import('@/types/menu').MenuItem> {
  const token = localStorage.getItem('auth_token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE_URL}/menu-items/${itemId}/update-stock/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({ increment })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to update stock');
  }

  return response.json();
}

// Request waiter assistance for a table
export async function requestAssistance(tableId: number): Promise<import('@/types/table').Table> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/tables/${tableId}/request-assistance/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to request assistance');
  }

  return response.json();
}

// Clear assistance flag for a table (staff only)
export async function clearAssistance(tableId: number): Promise<import('@/types/table').Table> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/tables/${tableId}/clear-assistance/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to clear assistance');
  }

  return response.json();
}

// Push waiter suggestions to a table
export async function pushSuggestion(tableId: number, suggestions: string): Promise<import('@/types/table').Table> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/tables/${tableId}/push-suggestion/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({ suggestions })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to push suggestion');
  }

  return response.json();
}

export async function acceptPublicSuggestions(tableId: number, itemIds: number[]): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/tables/${tableId}/accept-suggestion/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item_ids: itemIds }),
    cache: 'no-store',
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to add items to your order');
  }

  return response.json();
}

// Fetch manager dashboard data
export async function fetchManagerDashboard(): Promise<any> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/manager/dashboard/`, {
    headers: { 'Authorization': `Token ${token}` }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to fetch dashboard data');
  }

  return response.json();
}

// Fetch employee sales data
export async function fetchEmployeeData(): Promise<any[]> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/manager/employees/`, {
    headers: { 'Authorization': `Token ${token}` }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to fetch employee data');
  }

  return response.json();
}

// Fetch tables with unpaid orders
export async function fetchUnpaidTables(): Promise<any[]> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/tables/unpaid/`, {
    headers: { 'Authorization': `Token ${token}` }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to fetch unpaid tables');
  }

  return response.json();
}

// Mark an order as paid
export async function payOrder(orderId: number): Promise<import('@/types/order').Order> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}/pay/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to process payment');
  }

  return response.json();
}

// ---- Manager Menu Management ----

export async function createMenuItem(data: Record<string, any>): Promise<MenuItem> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/menu-items/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || JSON.stringify(errorData) || 'Failed to create menu item');
  }

  return mapMenuItem(await response.json());
}

export async function updateMenuItem(id: number, data: Record<string, any>): Promise<MenuItem> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/menu-items/${id}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || JSON.stringify(errorData) || 'Failed to update menu item');
  }

  return mapMenuItem(await response.json());
}

export async function deleteMenuItem(id: number): Promise<void> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/menu-items/${id}/`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Token ${token}`
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to delete menu item');
  }
}

export async function updateStockPrice(id: number, stockPrice: number): Promise<MenuItem> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/menu-items/${id}/update-stock-price/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({ stock_price: stockPrice })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to update stock price');
  }

  return mapMenuItem(await response.json());
}

export async function updateProfitMargin(id: number, margin: number): Promise<MenuItem> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/menu-items/${id}/update-profit-margin/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`
    },
    body: JSON.stringify({ profit_margin: margin })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to update profit margin');
  }

  return mapMenuItem(await response.json());
}

export async function fetchMenuItemsAuth(): Promise<MenuItem[]> {
  const token = localStorage.getItem('auth_token');
  if (!token) throw new Error('Not authenticated');

  const response = await fetch(`${API_BASE_URL}/menu-items/`, {
    headers: {
      'Authorization': `Token ${token}`
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch menu items');
  }

  const data = await response.json();
  return data.map(mapMenuItem);
}
