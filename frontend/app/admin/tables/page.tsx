"use client";

import { useEffect, useState, useCallback } from "react";
import { Table } from "@/types/table";
import { fetchTables, assignWaiterToTable, fetchWaiters, clearAssistance, fetchUnpaidTables } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";
import { toast } from "sonner";
import { Loader2, Users, Map, Bell, BellOff, Sparkles, DollarSign } from "lucide-react";
import { WaiterSuggestionBuilder } from "@/components/WaiterSuggestionBuilder";

export default function StaffTablesPage() {
    const { user, isManager, isAdmin, isWaiter } = useAuth();
    const [tables, setTables] = useState<Table[]>([]);
    const [waiters, setWaiters] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [assigningId, setAssigningId] = useState<number | null>(null);
    const [clearingId, setClearingId] = useState<number | null>(null);
    const [suggestModalTable, setSuggestModalTable] = useState<Table | null>(null);
    const [unpaidData, setUnpaidData] = useState<Record<number, { total_owed: number; unpaid_order_count: number }>>({});

    // Only Managers and Admins can assign tables/zones
    const canAssign = isManager || isAdmin;
    const canView = isManager || isAdmin || isWaiter;

    const alertCount = tables.filter(t => t.needs_assistance).length;

    const loadData = useCallback(async () => {
        try {
            const [tableData, waiterData, unpaidTables] = await Promise.all([
                fetchTables(),
                canAssign ? fetchWaiters() : Promise.resolve([]),
                fetchUnpaidTables().catch(() => [])
            ]);
            setTables(tableData.sort((a, b) => a.number - b.number));
            setWaiters(waiterData);
            // Build a lookup map by table number
            const unpaidMap: Record<number, { total_owed: number; unpaid_order_count: number }> = {};
            for (const ut of unpaidTables) {
                unpaidMap[ut.number] = { total_owed: ut.total_owed, unpaid_order_count: ut.unpaid_order_count };
            }
            setUnpaidData(unpaidMap);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load table data.");
        } finally {
            setIsLoading(false);
        }
    }, [canAssign]);

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 10000); // 10 sec refresh for faster alert detection
        return () => clearInterval(interval);
    }, [loadData]);

    const handleAssignWaiter = async (tableId: number, waiterId: number | null) => {
        setAssigningId(tableId);
        try {
            await assignWaiterToTable(tableId, waiterId);
            toast.success(waiterId ? `Assigned waiter to Table ${tableId}` : `Cleared waiter matching for Table ${tableId}`);
            await loadData();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to assign table");
        } finally {
            setAssigningId(null);
        }
    };

    const handleClearAssistance = async (table: Table) => {
        setClearingId(table.id);
        try {
            await clearAssistance(table.id);
            toast.success(`Cleared assistance alert for Table ${table.number}`);
            await loadData();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to clear alert");
        } finally {
            setClearingId(null);
        }
    };

    if (isLoading && tables.length === 0) {
        return (
            <>
                <Header />
                <div className="pt-20 min-h-screen flex items-center justify-center">
                    <div className="flex flex-col items-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                        <p className="text-muted-foreground">Loading floor plan...</p>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    if (!canView) {
        return (
            <>
                <Header />
                <div className="pt-20 min-h-screen">
                    <div className="max-w-4xl mx-auto px-6 py-16 text-center">
                        <h1 className="text-3xl font-serif mb-4 text-destructive">Access Denied</h1>
                        <p className="text-muted-foreground">Only Staff members can view the floor plan.</p>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    return (
        <>
            <Header />
            <div className="pt-20 min-h-screen bg-muted/10">
                <div className="max-w-5xl mx-auto px-6 py-10 md:py-16">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <h1 className="text-3xl font-serif font-bold text-foreground flex items-center gap-3">
                                <Map className="w-8 h-8 text-primary" />
                                Manage Floor Zones
                            </h1>
                            <p className="text-muted-foreground mt-1">
                                {canAssign ? "Assign specific waiters to cover specific tables for the shift." : "View your assigned zones for this shift."}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            {alertCount > 0 && (
                                <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
                                    <Bell className="w-4 h-4 text-red-600 animate-bounce" />
                                    <span className="text-sm font-semibold text-red-700">
                                        {alertCount} {alertCount === 1 ? 'table needs' : 'tables need'} assistance
                                    </span>
                                </div>
                            )}
                            <Button variant="outline" onClick={loadData} disabled={isLoading}>
                                {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                Refresh Floor
                            </Button>
                        </div>
                    </div>

                    <div className="bg-card p-6 md:p-8 rounded-xl border shadow-sm">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 md:gap-6">
                            {tables.map((table) => {
                                const isTaken = table.status === 'taken';
                                const hasWaiter = table.waiter !== null && table.waiter !== undefined;
                                const isAssigning = assigningId === table.id;
                                const needsHelp = table.needs_assistance;
                                const isClearing = clearingId === table.id;

                                return (
                                    <div
                                        key={table.id}
                                        className={`
                                            relative rounded-xl border-2 p-4 flex flex-col h-full transition-all duration-300
                                            ${needsHelp
                                                ? 'border-red-400 bg-red-50 shadow-md ring-2 ring-red-200 dark:bg-red-950/20 dark:border-red-500 dark:ring-red-800'
                                                : hasWaiter
                                                    ? 'border-primary/50 bg-primary/5 shadow-sm'
                                                    : isTaken
                                                        ? 'border-destructive/30 bg-destructive/5'
                                                        : 'border-border bg-background'
                                            }
                                        `}
                                    >
                                        {/* Assistance Alert Badge */}
                                        {needsHelp && (
                                            <div className="absolute -top-2.5 -right-2.5 z-10">
                                                <div className="relative">
                                                    <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-40" />
                                                    <div className="relative bg-red-500 text-white rounded-full p-1.5 shadow-lg">
                                                        <Bell className="w-3.5 h-3.5" />
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex justify-between items-start mb-2">
                                            <span className="font-serif text-2xl font-bold">
                                                {table.number}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                {unpaidData[table.number] && (
                                                    <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 flex items-center gap-0.5" title={`${unpaidData[table.number].unpaid_order_count} unpaid order(s)`}>
                                                        <DollarSign className="w-3 h-3" />
                                                        £{unpaidData[table.number].total_owed.toFixed(0)}
                                                    </span>
                                                )}
                                                <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${!isTaken ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400' : 'bg-destructive/10 text-destructive'
                                                    }`}>
                                                    {isTaken ? 'Taken' : 'Free'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex-grow flex flex-col justify-center my-4">
                                            <label className="text-xs font-semibold text-muted-foreground mb-1.5 flex flex-col">
                                                {canAssign ? "Assign Zone To:" : "Assigned Zone:"}
                                                {canAssign ? (
                                                    <select
                                                        disabled={isAssigning}
                                                        value={table.waiter || ""}
                                                        onChange={(e) => {
                                                            const val = e.target.value;
                                                            handleAssignWaiter(table.id, val ? parseInt(val) : null);
                                                        }}
                                                        className="mt-1 bg-background border border-border text-foreground text-sm rounded-md focus:ring-primary focus:border-primary block w-full p-2 cursor-pointer appearance-none"
                                                    >
                                                        <option value="">-- Unassigned --</option>
                                                        {waiters.map(w => (
                                                            <option key={w.id} value={w.id}>{w.first_name || w.username}</option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <div className="mt-1 bg-muted/50 border border-border text-foreground/80 text-sm rounded-md flex items-center w-full p-2 h-[38px]">
                                                        {table.waiter_name || "-- Unassigned --"}
                                                    </div>
                                                )}
                                            </label>
                                            {isAssigning && (
                                                <div className="flex justify-center mt-2">
                                                    <Loader2 className="w-4 h-4 text-primary animate-spin" />
                                                </div>
                                            )}
                                        </div>

                                        {/* Clear Assistance Button */}
                                        {needsHelp && (
                                            <Button
                                                size="sm"
                                                onClick={() => handleClearAssistance(table)}
                                                disabled={isClearing}
                                                className="w-full bg-red-500 hover:bg-red-600 text-white text-xs mt-auto shadow-sm"
                                            >
                                                {isClearing ? (
                                                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                                                ) : (
                                                    <BellOff className="w-3.5 h-3.5 mr-1.5" />
                                                )}
                                                Clear Alert
                                            </Button>
                                        )}

                                        {canView && isTaken && !needsHelp && (
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                onClick={() => setSuggestModalTable(table)}
                                                className="w-full text-xs mt-auto border-primary/50 text-primary hover:bg-primary/10 shadow-sm transition-all"
                                            >
                                                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                                                Suggest Items
                                            </Button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {tables.length === 0 && !isLoading && (
                            <div className="text-center py-12 text-muted-foreground">
                                No tables found in the database.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {suggestModalTable && (
                <WaiterSuggestionBuilder
                    tableId={suggestModalTable.id}
                    tableNumber={suggestModalTable.number}
                    isOpen
                    onClose={() => setSuggestModalTable(null)}
                />
            )}

            <Footer />
        </>
    );
}
