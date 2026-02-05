'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShoppingBasket, Clock, User as UserIcon, LogOut, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Header } from '@/components/header';
import { Footer } from '@/components/landing/footer';
import { ProfileEditForm } from '@/components/profile/ProfileEditForm';
import { useBasket } from '@/contexts/BasketContext';
import { toast } from 'sonner';
import { fetchOrders } from '@/lib/api';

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

const MOCK_ORDERS = [
    {
        id: 1234,
        status: 'cooking',
        items: 3,
        total: 45.00,
        estimated_time: '15 mins',
        progress: 60
    },
    {
        id: 1233,
        status: 'delivered',
        items: 2,
        total: 28.50,
        estimated_time: 'Completed',
        progress: 100
    }
];

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const { state: basketState, totalPrice } = useBasket();

    const [orders, setOrders] = useState<any[]>([]);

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

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        toast.success('Logged out successfully');
        router.push('/');
    };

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
                                <CardDescription>@{user.username} • {user.role.charAt(0).toUpperCase() + user.role.slice(1)}</CardDescription>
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

                    <Tabs defaultValue="basket" className="w-full">
                        <TabsList className="grid w-full grid-cols-2 max-w-md">
                            <TabsTrigger value="basket">
                                <ShoppingBasket className="h-4 w-4 mr-2" />
                                Basket ({basketState.items.length})
                            </TabsTrigger>
                            <TabsTrigger value="orders">
                                <Clock className="h-4 w-4 mr-2" />
                                Orders
                            </TabsTrigger>
                        </TabsList>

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
                                            <Button className="w-full bg-primary hover:bg-primary/90" onClick={() => router.push('/order-confirmation?orderId=1234')}>
                                                Proceed to Checkout
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="orders" className="mt-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Your Orders</CardTitle>
                                    <CardDescription>Track your active and past orders</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        {orders.length === 0 ? (
                                            <p className="text-muted-foreground text-center py-8">No orders yet.</p>
                                        ) : (
                                            orders.map((order) => (
                                                <div key={order.id} className="rounded-lg border p-4">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold">Order #{order.id}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {new Date(order.created_at).toLocaleString()}
                                                            </span>
                                                        </div>
                                                        <span className={`text-xs px-2 py-0.5 rounded-full ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                            order.status === 'ready' ? 'bg-green-100 text-green-800' :
                                                                'bg-gray-100 text-gray-800'
                                                            }`}>
                                                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                        </span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground pb-2 border-b mb-2">
                                                        {order.items.length} items • £{parseFloat(order.total_price).toFixed(2)}
                                                    </p>
                                                    <div className="space-y-1">
                                                        {order.items.map((item: any, idx: number) => (
                                                            <div key={idx} className="flex justify-between text-sm">
                                                                <span className="text-muted-foreground">
                                                                    {item.quantity}x {item.menu_item?.name || 'Unknown Item'}
                                                                </span>
                                                                <span>£{((parseFloat(item.menu_item?.price || '0') * item.quantity)).toFixed(2)}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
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
