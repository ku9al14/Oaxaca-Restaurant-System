"use client";

import { useEffect, useState, useCallback } from "react";
import { fetchManagerDashboard } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
    Loader2,
    LayoutDashboard,
    Users,
    ShoppingCart,
    Bell,
    Package,
    AlertTriangle,
    CheckCircle2,
    Clock,
    ChefHat,
    Truck,
    RefreshCw,
} from "lucide-react";

interface DashboardData {
    tables: {
        id: number;
        number: number;
        status: string;
        waiter_name: string | null;
        active_orders: number;
        pending_orders: number;
        preparing_orders: number;
        ready_orders: number;
    }[];
    orders: {
        total: number;
        pending: number;
        preparing: number;
        ready: number;
        delivered: number;
    };
    service_requests: number;
    stock: {
        total_items: number;
        low_stock: { id: number; name: string; stock_quantity: number; low_stock_threshold: number }[];
        out_of_stock: { id: number; name: string }[];
    };
}

export default function ManagerDashboardPage() {
    const { isManager, isAdmin } = useAuth();
    const [data, setData] = useState<DashboardData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const canView = isManager || isAdmin;

    const loadData = useCallback(async () => {
        try {
            const result = await fetchManagerDashboard();
            setData(result);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load dashboard data.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 15000);
        return () => clearInterval(interval);
    }, [loadData]);

    if (isLoading && !data) {
        return (
            <>
                <Header />
                <div className="pt-20 min-h-screen flex items-center justify-center">
                    <div className="flex flex-col items-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                        <p className="text-muted-foreground">Loading dashboard...</p>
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
                        <p className="text-muted-foreground">Only managers and admins can view the dashboard.</p>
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
                <div className="max-w-6xl mx-auto px-6 py-10">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <h1 className="text-3xl font-serif font-bold text-foreground flex items-center gap-3">
                                <LayoutDashboard className="w-8 h-8 text-primary" />
                                Manager Dashboard
                            </h1>
                            <p className="text-muted-foreground mt-1">
                                Real-time overview of restaurant operations
                            </p>
                        </div>
                        <Button variant="outline" onClick={loadData} disabled={isLoading}>
                            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                            Refresh
                        </Button>
                    </div>

                    {data && (
                        <>
                            {/* Order Status Summary Cards */}
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                                <Card className="p-4 text-center">
                                    <ShoppingCart className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                                    <p className="text-2xl font-bold">{data.orders.total}</p>
                                    <p className="text-xs text-muted-foreground">Total Orders</p>
                                </Card>
                                <Card className="p-4 text-center border-amber-200 bg-amber-50/50">
                                    <Clock className="w-6 h-6 mx-auto mb-2 text-amber-600" />
                                    <p className="text-2xl font-bold text-amber-700">{data.orders.pending}</p>
                                    <p className="text-xs text-amber-600">Pending</p>
                                </Card>
                                <Card className="p-4 text-center border-blue-200 bg-blue-50/50">
                                    <ChefHat className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                                    <p className="text-2xl font-bold text-blue-700">{data.orders.preparing}</p>
                                    <p className="text-xs text-blue-600">Preparing</p>
                                </Card>
                                <Card className="p-4 text-center border-emerald-200 bg-emerald-50/50">
                                    <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                                    <p className="text-2xl font-bold text-emerald-700">{data.orders.ready}</p>
                                    <p className="text-xs text-emerald-600">Ready</p>
                                </Card>
                                <Card className="p-4 text-center border-gray-200 bg-gray-50/50">
                                    <Truck className="w-6 h-6 mx-auto mb-2 text-gray-600" />
                                    <p className="text-2xl font-bold text-gray-700">{data.orders.delivered}</p>
                                    <p className="text-xs text-gray-600">Delivered</p>
                                </Card>
                            </div>

                            {/* Service Requests Alert */}
                            {data.service_requests > 0 && (
                                <Card className="p-4 mb-8 border-red-200 bg-red-50 flex items-center gap-3">
                                    <Bell className="w-6 h-6 text-red-600 animate-bounce" />
                                    <div>
                                        <p className="font-semibold text-red-700">
                                            {data.service_requests} table{data.service_requests > 1 ? 's' : ''} requesting assistance
                                        </p>
                                        <p className="text-sm text-red-600">Go to the floor plan to respond.</p>
                                    </div>
                                </Card>
                            )}

                            <div className="grid md:grid-cols-2 gap-6 mb-8">
                                {/* Tables Overview */}
                                <Card className="p-6">
                                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                        <Users className="w-5 h-5 text-primary" />
                                        Tables Overview
                                    </h2>
                                    <div className="space-y-2 max-h-80 overflow-y-auto">
                                        {data.tables.map((table) => (
                                            <div key={table.id} className={`flex items-center justify-between p-3 rounded-lg border ${table.status === 'taken' ? 'bg-primary/5 border-primary/20' : 'bg-background border-border'}`}>
                                                <div>
                                                    <span className="font-semibold">Table {table.number}</span>
                                                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${table.status === 'taken' ? 'bg-destructive/10 text-destructive' : 'bg-green-100 text-green-700'}`}>
                                                        {table.status}
                                                    </span>
                                                </div>
                                                <div className="text-right text-sm">
                                                    <p className="text-muted-foreground">
                                                        {table.waiter_name || 'No waiter'}
                                                    </p>
                                                    {table.active_orders > 0 && (
                                                        <p className="text-xs text-primary font-medium">
                                                            {table.active_orders} active order{table.active_orders > 1 ? 's' : ''}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </Card>

                                {/* Stock Inventory */}
                                <Card className="p-6">
                                    <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                        <Package className="w-5 h-5 text-primary" />
                                        Stock Alerts
                                    </h2>

                                    {data.stock.out_of_stock.length > 0 && (
                                        <div className="mb-4">
                                            <p className="text-sm font-medium text-red-700 mb-2 flex items-center gap-1">
                                                <AlertTriangle className="w-4 h-4" />
                                                Out of Stock ({data.stock.out_of_stock.length})
                                            </p>
                                            <div className="space-y-1">
                                                {data.stock.out_of_stock.map((item) => (
                                                    <div key={item.id} className="text-sm px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-700">
                                                        {item.name}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {data.stock.low_stock.length > 0 && (
                                        <div>
                                            <p className="text-sm font-medium text-orange-700 mb-2 flex items-center gap-1">
                                                <AlertTriangle className="w-4 h-4" />
                                                Low Stock ({data.stock.low_stock.length})
                                            </p>
                                            <div className="space-y-1">
                                                {data.stock.low_stock.map((item) => (
                                                    <div key={item.id} className="flex justify-between text-sm px-3 py-2 bg-orange-50 border border-orange-200 rounded-lg">
                                                        <span className="text-orange-700">{item.name}</span>
                                                        <span className="font-medium text-orange-800">{item.stock_quantity} left</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {data.stock.out_of_stock.length === 0 && data.stock.low_stock.length === 0 && (
                                        <div className="text-center py-8 text-muted-foreground">
                                            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-500" />
                                            <p>All stock levels are healthy</p>
                                        </div>
                                    )}
                                </Card>
                            </div>

                            {/* Quick Links */}
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                <a href="/admin/tables" className="block">
                                    <Card className="p-4 text-center hover:border-primary/50 hover:shadow-md transition-all cursor-pointer">
                                        <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
                                        <p className="text-sm font-medium">Floor Plan</p>
                                    </Card>
                                </a>
                                <a href="/admin/orders" className="block">
                                    <Card className="p-4 text-center hover:border-primary/50 hover:shadow-md transition-all cursor-pointer">
                                        <ShoppingCart className="w-6 h-6 mx-auto mb-2 text-primary" />
                                        <p className="text-sm font-medium">Orders</p>
                                    </Card>
                                </a>
                                <a href="/kitchen" className="block">
                                    <Card className="p-4 text-center hover:border-primary/50 hover:shadow-md transition-all cursor-pointer">
                                        <ChefHat className="w-6 h-6 mx-auto mb-2 text-primary" />
                                        <p className="text-sm font-medium">Kitchen</p>
                                    </Card>
                                </a>
                                <a href="/manager/menu" className="block">
                                    <Card className="p-4 text-center hover:border-primary/50 hover:shadow-md transition-all cursor-pointer">
                                        <Package className="w-6 h-6 mx-auto mb-2 text-primary" />
                                        <p className="text-sm font-medium">Menu</p>
                                    </Card>
                                </a>
                                <a href="/manager/employees" className="block">
                                    <Card className="p-4 text-center hover:border-primary/50 hover:shadow-md transition-all cursor-pointer">
                                        <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
                                        <p className="text-sm font-medium">Employees</p>
                                    </Card>
                                </a>
                            </div>
                        </>
                    )}
                </div>
            </div>
            <Footer />
        </>
    );
}
