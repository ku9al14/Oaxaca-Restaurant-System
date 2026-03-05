'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShoppingBasket, Clock, User as UserIcon, LogOut, Edit, Utensils, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Header } from '@/components/header';
import { Footer } from '@/components/landing/footer';
import { ProfileEditForm } from '@/components/profile/ProfileEditForm';
import { CustomerOrderCard } from '@/components/order/CustomerOrderCard';
import { useBasket } from '@/contexts/BasketContext';
import { toast } from 'sonner';
import { fetchOrders } from '@/lib/api';
import { Order } from '@/types/order';

interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    date_joined: string;
    email_verified?: boolean;
}

const DEMO_USER: User = {
    id: 999,
    username: "guest_demo",
    email: "guest@example.com",
    first_name: "Guest",
    last_name: "User",
    role: "visitor",
    date_joined: new Date().toISOString()
};

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const { state: basketState, totalPrice } = useBasket();
    const [orders, setOrders] = useState<Order[]>([]);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const loadOrders = useCallback(async () => {
        try {
            const ordersData = await fetchOrders();
            setOrders(ordersData);
        } catch (err) {
            console.error("Failed to load orders", err);
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('auth_token');

        if (!token) {
            toast.error('Please log in to view your profile');
            router.push('/auth/login');
            return;
        }

        if (token === 'guest_demo_token') {
            setUser(DEMO_USER);
            setLoading(false);
            return;
        }

        const loadData = async () => {
            try {
                const [userResponse, ordersData] = await Promise.all([
                    fetch('http://127.0.0.1:8000/api/users/me/', {
                        headers: {
                            'Authorization': `Token ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }),
                    fetchOrders().catch(err => {
                        console.error("Failed to load orders", err);
                        return [];
                    })
                ]);

                if (userResponse.status === 401 || userResponse.status === 403) {
                    throw new Error('Session expired');
                }

                if (!userResponse.ok) {
                    throw new Error('Failed to fetch profile');
                }

                const userData = await userResponse.json();
                setUser(userData);
                setOrders(ordersData);
            } catch (error) {
                toast.error('Error loading profile');
                localStorage.removeItem('auth_token');
                router.push('/auth/login');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [router]);

    // Auto-refresh orders every 15 seconds
    useEffect(() => {
        if (!user || user.username === 'guest_demo') return;
        const interval = setInterval(loadOrders, 15000);
        return () => clearInterval(interval);
    }, [user, loadOrders]);

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        toast.success('Logged out successfully');
        router.push('/');
    };

    const handleOrderUpdate = (updatedOrder: Order) => {
        setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    };

    const handleManualRefresh = async () => {
        setIsRefreshing(true);
        await loadOrders();
        setIsRefreshing(false);
    };

    // Sort orders: active eat-in first, then by date (newest first)
    const sortedOrders = [...orders].sort((a, b) => {
        const aIsActiveEatin = a.location === 'eatin' && !a.has_paid && a.status !== 'delivered';
        const bIsActiveEatin = b.location === 'eatin' && !b.has_paid && b.status !== 'delivered';
        if (aIsActiveEatin && !bIsActiveEatin) return -1;
        if (!aIsActiveEatin && bIsActiveEatin) return 1;
        // Then unpaid eat-in that are delivered
        const aUnpaidEatin = a.location === 'eatin' && !a.has_paid;
        const bUnpaidEatin = b.location === 'eatin' && !b.has_paid;
        if (aUnpaidEatin && !bUnpaidEatin) return -1;
        if (!aUnpaidEatin && bUnpaidEatin) return 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    const activeEatInCount = orders.filter(o => o.location === 'eatin' && !o.has_paid).length;

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <>
            <Header />
            <div className="min-h-screen bg-muted/20 pt-24 pb-12">
                <div className="container mx-auto px-4 space-y-8">

                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-foreground">My Profile</h1>
                            <p className="text-muted-foreground">Manage your account and view your orders</p>
                        </div>
                        <Button
                            variant="outline"
                            onClick={handleLogout}
                            className="w-fit border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                        >
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </Button>
                    </div>

                    <Card>
                        <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                            <div className="bg-primary/10 p-3 rounded-full">
                                <UserIcon className="h-6 w-6 text-primary" />
                            </div>
                            <div className="flex-1">
                                <CardTitle>{user.first_name} {user.last_name}</CardTitle>
                                <CardDescription>@{user.username} &bull; {user.role.charAt(0).toUpperCase() + user.role.slice(1)}</CardDescription>
                            </div>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setEditMode(!editMode)}
                                className="text-primary"
                            >
                                <Edit className="h-4 w-4 mr-2" />
                                {editMode ? 'Cancel' : 'Edit'}
                            </Button>
                        </CardHeader>
                        <CardContent className="pt-4">
                            {!editMode ? (
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Email</p>
                                        <p>{user.email}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground">Member Since</p>
                                        <p>{new Date(user.date_joined).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ) : (
                                <ProfileEditForm user={user} onUpdate={(updated) => { setUser(updated); setEditMode(false); }} />
                            )}
                        </CardContent>
                    </Card>

                    <Tabs defaultValue="orders" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 max-w-md">
                            <TabsTrigger value="orders">
                                <Clock className="h-4 w-4 mr-2" />
                                Orders
                                {activeEatInCount > 0 && (
                                    <span className="ml-2 inline-flex items-center justify-center h-5 min-w-5 px-1.5 text-xs font-bold text-white bg-primary rounded-full">
                                        {activeEatInCount}
                                    </span>
                                )}
                            </TabsTrigger>
                            <TabsTrigger value="basket">
                                <ShoppingBasket className="h-4 w-4 mr-2" />
                                Basket ({basketState.items.length})
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="orders" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <CardTitle>Your Orders</CardTitle>
                                            <CardDescription>Track your active and past orders</CardDescription>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleManualRefresh}
                                            disabled={isRefreshing}
                                            className="text-muted-foreground hover:text-foreground"
                                        >
                                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    {sortedOrders.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-lg bg-muted/10">
                                            <Utensils className="h-10 w-10 text-muted-foreground mb-3 opacity-50" />
                                            <h3 className="font-semibold text-lg">No orders yet</h3>
                                            <p className="text-sm text-muted-foreground mb-4">Your orders will appear here once you place one.</p>
                                            <Button onClick={() => router.push('/menu-page')} className="bg-primary hover:bg-primary/90">
                                                Browse Menu
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {/* Active Dine-In Section Header */}
                                            {activeEatInCount > 0 && (
                                                <div className="flex items-center gap-2 pb-1">
                                                    <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                                                    <p className="text-sm font-medium text-primary">
                                                        {activeEatInCount} active dine-in {activeEatInCount === 1 ? 'order' : 'orders'}
                                                    </p>
                                                </div>
                                            )}

                                            {sortedOrders.map((order) => (
                                                <CustomerOrderCard
                                                    key={order.id}
                                                    order={order}
                                                    onOrderUpdate={handleOrderUpdate}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="basket" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Current Basket</CardTitle>
                                    <CardDescription>Items you are currently adding</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {basketState.items.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-10 text-center border-2 border-dashed rounded-lg bg-muted/10">
                                            <ShoppingBasket className="h-10 w-10 text-muted-foreground mb-3 opacity-50" />
                                            <h3 className="font-semibold text-lg">Your basket is empty</h3>
                                            <p className="text-sm text-muted-foreground mb-4">Start exploring our menu to add items.</p>
                                            <Button onClick={() => router.push('/menu-page')} className="bg-primary hover:bg-primary/90">View Menu</Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {basketState.items.map((item) => (
                                                <div key={item.menuItem.id} className="flex justify-between items-center p-4 border rounded-lg">
                                                    <div>
                                                        <p className="font-semibold">{item.menuItem.name}</p>
                                                        <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                                                    </div>
                                                    <p className="font-semibold text-primary">£{(parseFloat(item.menuItem.price) * item.quantity).toFixed(2)}</p>
                                                </div>
                                            ))}
                                            <div className="flex justify-between items-center pt-4 border-t">
                                                <span className="text-lg font-bold">Total</span>
                                                <span className="text-lg font-bold text-primary">£{totalPrice.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
            <Footer />
        </>
    );
}
