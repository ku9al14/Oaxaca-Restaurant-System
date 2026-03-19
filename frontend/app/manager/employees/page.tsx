"use client";

import { useEffect, useState, useCallback } from "react";
import { fetchEmployeeData } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
    Loader2,
    Users,
    RefreshCw,
    TrendingUp,
    ShoppingCart,
    DollarSign,
    MapPin,
} from "lucide-react";

interface Employee {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    role: string;
    is_active: boolean;
    date_joined: string;
    orders_served: number;
    total_sales: number;
    avg_order_value: number;
    assigned_tables: number;
}

const ROLE_LABELS: Record<string, string> = {
    foh: 'Front of House',
    boh: 'Back of House',
    manager: 'Manager',
    admin: 'Admin',
};

export default function EmployeesPage() {
    const { isManager, isAdmin } = useAuth();
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const canView = isManager || isAdmin;

    const loadData = useCallback(async () => {
        try {
            const result = await fetchEmployeeData();
            setEmployees(result);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load employee data.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    if (isLoading && employees.length === 0) {
        return (
            <>
                <Header />
                <div className="pt-20 min-h-screen flex items-center justify-center">
                    <div className="flex flex-col items-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary mb-4" />
                        <p className="text-muted-foreground">Loading employee data...</p>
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
                        <p className="text-muted-foreground">Only managers and admins can view employee data.</p>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    const totalSales = employees.reduce((sum, e) => sum + e.total_sales, 0);
    const totalOrders = employees.reduce((sum, e) => sum + e.orders_served, 0);

    return (
        <>
            <Header />
            <div className="pt-20 min-h-screen bg-muted/10">
                <div className="max-w-6xl mx-auto px-6 py-10">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                        <div>
                            <h1 className="text-3xl font-serif font-bold text-foreground flex items-center gap-3">
                                <Users className="w-8 h-8 text-primary" />
                                Employee Data & Sales
                            </h1>
                            <p className="text-muted-foreground mt-1">
                                Track staff performance and sales metrics
                            </p>
                        </div>
                        <Button variant="outline" onClick={loadData} disabled={isLoading}>
                            {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                            Refresh
                        </Button>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                        <Card className="p-4 text-center">
                            <Users className="w-6 h-6 mx-auto mb-2 text-primary" />
                            <p className="text-2xl font-bold">{employees.length}</p>
                            <p className="text-xs text-muted-foreground">Total Staff</p>
                        </Card>
                        <Card className="p-4 text-center border-emerald-200 bg-emerald-50/50">
                            <DollarSign className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                            <p className="text-2xl font-bold text-emerald-700">£{totalSales.toFixed(2)}</p>
                            <p className="text-xs text-emerald-600">Total Sales</p>
                        </Card>
                        <Card className="p-4 text-center border-blue-200 bg-blue-50/50">
                            <ShoppingCart className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                            <p className="text-2xl font-bold text-blue-700">{totalOrders}</p>
                            <p className="text-xs text-blue-600">Total Orders Served</p>
                        </Card>
                    </div>

                    {/* Employee Table */}
                    <Card className="overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b bg-muted/50">
                                        <th className="text-left px-4 py-3 text-sm font-semibold">Employee</th>
                                        <th className="text-left px-4 py-3 text-sm font-semibold">Role</th>
                                        <th className="text-center px-4 py-3 text-sm font-semibold">Status</th>
                                        <th className="text-center px-4 py-3 text-sm font-semibold">
                                            <span className="flex items-center justify-center gap-1"><ShoppingCart className="w-3.5 h-3.5" /> Orders</span>
                                        </th>
                                        <th className="text-center px-4 py-3 text-sm font-semibold">
                                            <span className="flex items-center justify-center gap-1"><DollarSign className="w-3.5 h-3.5" /> Sales</span>
                                        </th>
                                        <th className="text-center px-4 py-3 text-sm font-semibold">
                                            <span className="flex items-center justify-center gap-1"><TrendingUp className="w-3.5 h-3.5" /> Avg Order</span>
                                        </th>
                                        <th className="text-center px-4 py-3 text-sm font-semibold">
                                            <span className="flex items-center justify-center gap-1"><MapPin className="w-3.5 h-3.5" /> Tables</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {employees.map((emp) => (
                                        <tr key={emp.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-3">
                                                <div>
                                                    <p className="font-medium text-foreground">
                                                        {emp.first_name && emp.last_name
                                                            ? `${emp.first_name} ${emp.last_name}`
                                                            : emp.username}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">@{emp.username}</p>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="text-sm px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                                                    {ROLE_LABELS[emp.role] || emp.role}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${emp.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                    {emp.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center font-medium">{emp.orders_served}</td>
                                            <td className="px-4 py-3 text-center font-medium text-emerald-700">£{emp.total_sales.toFixed(2)}</td>
                                            <td className="px-4 py-3 text-center font-medium">£{emp.avg_order_value.toFixed(2)}</td>
                                            <td className="px-4 py-3 text-center font-medium">{emp.assigned_tables > 0 ? emp.assigned_tables : '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {employees.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                                No staff members found.
                            </div>
                        )}
                    </Card>
                </div>
            </div>
            <Footer />
        </>
    );
}
