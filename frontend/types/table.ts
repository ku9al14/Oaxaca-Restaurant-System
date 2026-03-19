export type TableStatus = 'available' | 'taken';


export interface Table {
    id: number;
    number: number;
    status: TableStatus;
    size: number;
    waiter?: number;
    waiter_name?: string;
    needs_assistance?: boolean;
    current_suggestions?: string;
}
