
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ShoppingBasket, Clock, User as UserIcon, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

interface User {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    role: string;
    date_joined: string;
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

        const fetchUser = async () => {
            try {
                const response = await fetch('http://127.0.0.1:8000/api/users/me/', {
                    headers: {
                        'Authorization': `Token ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (response.status === 401 || response.status === 403) {
                    throw new Error('Session expired');
                }

                if (!response.ok) {
                    throw new Error('Failed to fetch profile');
                }

                const data = await response.json();
                setUser(data);
            } catch (error) {
                toast.error('Error loading profile');
                localStorage.removeItem('auth_token');
                router.push('/auth/login');
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('auth_token');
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
        <div className="min-h-screen bg-muted/20 p-6 md:p-10">
            <div className="mx-auto max-w-6xl space-y-8">

                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
                        <p className="text-muted-foreground">Manage your account and view your orders</p>
                    </div>
                    <Button variant="destructive" onClick={handleLogout} className="w-fit">
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-2">
                        <div className="bg-primary/10 p-3 rounded-full">
                            <UserIcon className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <CardTitle>{user.first_name} {user.last_name}</CardTitle>
                            <CardDescription>@{user.username} • {user.role.charAt(0).toUpperCase() + user.role.slice(1)}</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-4">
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
                    </CardContent>
                </Card>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Card className="lg:col-span-2">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ShoppingBasket className="h-5 w-5" />
                                Current Basket
                            </CardTitle>
                            <CardDescription>Items you are currently adding</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col items-center justify-center py-10 text-center border-2 border-dashed rounded-lg bg-muted/10">
                                <ShoppingBasket className="h-10 w-10 text-muted-foreground mb-3 opacity-50" />
                                <h3 className="font-semibold text-lg">Your basket is empty</h3>
                                <p className="text-sm text-muted-foreground mb-4">Start exploring our menu to add items.</p>
                                <Button onClick={() => router.push('/menu')}>View Menu</Button>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5" />
                                Recent Orders
                            </CardTitle>
                            <CardDescription>Track your active orders</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="rounded-lg border p-3">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-semibold">Order #1234</span>
                                        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full">Cooking</span>
                                    </div>
                                    <p className="text-sm text-muted-foreground">3 items • $45.00</p>
                                    <div className="mt-3 w-full bg-secondary h-1.5 rounded-full overflow-hidden">
                                        <div className="bg-primary h-full w-[60%]"></div>
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-1 text-right">Estimated: 15 mins</p>
                                </div>

                                <Button variant="outline" className="w-full">View All Orders</Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
