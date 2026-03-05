"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Table, TableStatus } from "@/types/table";
import { fetchTables } from "@/lib/api";

interface TableMapProps {
    onSelectTable: (tableId: number) => void;
    onCancel: () => void;
}

export function TableMap({ onSelectTable, onCancel }: TableMapProps) {
    const [tables, setTables] = useState<Table[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function loadTables() {
            try {
                const data = await fetchTables();


                const normalizedTables: Table[] = [];
                for (let i = 1; i <= 15; i++) {
                    const existing = data.find(t => t.number === i);
                    if (existing) {
                        normalizedTables.push(existing);
                    } else {
                        normalizedTables.push({
                            id: i * -1, // Temporary negative ID for mock tables
                            number: i,
                            status: 'available',
                            size: 4,
                        });
                    }
                }

                setTables(normalizedTables.sort((a, b) => a.number - b.number));
            } catch (error) {
                console.error(error);
                toast.error("Failed to load tables. Showing default map.");

                // Fallback mock tables 1-15 if API fails
                const mockTables: Table[] = Array.from({ length: 15 }, (_, i) => ({
                    id: (i + 1) * -1,
                    number: i + 1,
                    status: 'available',
                    size: 4,
                }));
                setTables(mockTables);
            } finally {
                setIsLoading(false);
            }
        }

        loadTables();
    }, []);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <Loader2 className="w-10 h-10 animate-spin text-primary mb-4" />
                <p className="font-sans text-muted-foreground animate-pulse">Loading table map...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-card rounded-lg overflow-hidden border border-border">
            <div className="p-4 border-b border-border bg-muted/30">
                <h3 className="font-serif text-lg text-foreground font-semibold">Select a Table</h3>
                <p className="font-sans text-sm text-muted-foreground">
                    Choose an available table for your order
                </p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-accent/20">
                <div className="grid grid-cols-3 gap-3 md:gap-4 max-w-sm mx-auto">
                    {tables.map((table) => {
                        const isAvailable = table.status === 'available';

                        return (
                            <button
                                key={table.id}
                                disabled={!isAvailable}
                                onClick={() => onSelectTable(table.id)}
                                className={`
                  relative aspect-square rounded-xl flex flex-col items-center justify-center transition-all duration-300 shadow-sm
                  ${isAvailable
                                        ? 'bg-background hover:bg-primary/10 border-2 border-border hover:border-primary/50 cursor-pointer hover:-translate-y-1 hover:shadow-md'
                                        : 'bg-muted border-2 border-muted-foreground/20 cursor-not-allowed opacity-80'
                                    }
                `}
                            >
                                <div className="font-serif text-xl md:text-2xl font-bold text-foreground mb-1">
                                    {table.number}
                                </div>

                                <div className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${isAvailable ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 'bg-destructive/10 text-destructive'
                                    }`}>
                                    {isAvailable ? 'Free' : 'Taken'}
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground font-sans">
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
                        <span>Available</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-destructive/10 border border-destructive/30"></div>
                        <span>Taken</span>
                    </div>
                </div>
            </div>

            <div className="p-4 border-t border-border bg-background">
                <Button
                    variant="outline"
                    onClick={onCancel}
                    className="w-full font-sans uppercase tracking-wide"
                >
                    Cancel
                </Button>
            </div>
        </div>
    );
}
