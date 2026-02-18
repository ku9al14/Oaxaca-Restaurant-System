export type OrderStatus = 'pending' | 'ready' | 'delivered';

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
    };
    quantity: number;
}

export interface Order {
    id: number;
    table_number: number;
    status: OrderStatus;
    created_at: string;
    items: OrderItem[];
    total_price: string;
    user: number;
}
