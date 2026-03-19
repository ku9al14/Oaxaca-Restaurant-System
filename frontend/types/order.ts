export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered';

export interface OrderItem {
    id: number;
    menu_item_id: number;
    menu_item: {
        id: number;
        name: string;
        description: string;
        price: string;
        image: string | null;
        category: {
            id: number;
            name: string;
        };
        allergens: {
            id: number;
            name: string;
        }[];
        allergen_details?: {
            id: number;
            name: string;
        }[];
    };
    quantity: number;
    customisations?: string;
}

export interface Order {
    id: number;
    table?: number;
    table_details?: {
        id: number;
        number: number;
        status: string;
        size: number;
        waiter?: number;
        waiter_name?: string;
        needs_assistance?: boolean;
    };
    status: OrderStatus;
    location: 'eatin' | 'takeaway';
    created_at: string;
    ready_at?: string;
    delivered_at?: string;
    confirmed_by_staff?: boolean;
    has_paid?: boolean;
    items: OrderItem[];
    total_price: string;
    user: number;
    username?: string;
    prep_time?: number;
    served_by?: number;
    served_by_name?: string;
}
