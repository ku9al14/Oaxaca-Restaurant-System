'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/header';
import { Footer } from '@/components/landing/footer';
import { useBasket } from '@/contexts/BasketContext';

function OrderConfirmationContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const orderId = searchParams.get('orderId') || '1234';
    const { state: basketState, totalPrice, clearBasket } = useBasket();
    const [orderItems, setOrderItems] = useState(basketState.items);
    const [orderTotal, setOrderTotal] = useState(totalPrice);

    // Save the order items on mount and clear basket
    useEffect(() => {
        if (basketState.items.length > 0) {
            setOrderItems(basketState.items);
            setOrderTotal(totalPrice);
            clearBasket();
        }
    }, []);

    // Calculate tax and total
    const subtotal = orderTotal;
    const tax = subtotal * 0.10; // 10% tax
    const total = subtotal + tax;

    return (
        <>
            <Header />
            <div className="min-h-screen bg-muted/20 pt-24 pb-12">
                <div className="container mx-auto px-4 max-w-2xl">
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                            <CheckCircle className="h-10 w-10 text-green-600" />
                        </div>
                        <h1 className="text-3xl font-bold text-foreground mb-2">Order Confirmed!</h1>
                        <p className="text-muted-foreground">
                            Thank you for your order. We&apos;re preparing your delicious meal.
                        </p>
                    </div>

                    <Card className="mb-6">
                        <CardHeader className="bg-primary/5">
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle className="text-foreground">Order #{orderId}</CardTitle>
                                    <CardDescription className="flex items-center gap-2 mt-2">
                                        <Clock className="h-4 w-4" />
                                        Estimated time: 25-30 minutes
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="space-y-4">
                                <div>
                                    <h3 className="font-semibold mb-3 text-foreground">Order Items</h3>
                                    {orderItems.length > 0 ? (
                                        <div className="space-y-2">
                                            {orderItems.map((item, index) => (
                                                <div key={index} className="flex justify-between items-center py-2 border-b last:border-0">
                                                    <div>
                                                        <p className="font-medium text-foreground">{item.menuItem.name}</p>
                                                        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                                                    </div>
                                                    <p className="font-semibold text-primary">£{(parseFloat(item.menuItem.price) * item.quantity).toFixed(2)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground text-center py-4">Your order has been placed.</p>
                                    )}
                                </div>

                                {orderItems.length > 0 && (
                                    <div className="border-t pt-4 space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Subtotal</span>
                                            <span className="text-foreground">£{subtotal.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Tax (10%)</span>
                                            <span className="text-foreground">£{tax.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between text-lg font-bold border-t pt-2">
                                            <span className="text-foreground">Total</span>
                                            <span className="text-primary">£{total.toFixed(2)}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="bg-card rounded-lg p-6 border mb-6">
                        <h3 className="font-semibold mb-2 text-foreground">What&apos;s Next?</h3>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                <span>Your order is being prepared by our kitchen team</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                <span>We&apos;ll notify you when your order is ready</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-primary mt-0.5">•</span>
                                <span>Track your order status in your profile</span>
                            </li>
                        </ul>
                    </div>

                    <div className="flex gap-4">
                        <Button
                            variant="outline"
                            className="flex-1"
                            onClick={() => router.push('/profile')}
                        >
                            View Profile
                        </Button>
                        <Button
                            className="flex-1 bg-primary hover:bg-primary/90"
                            onClick={() => router.push('/menu-page')}
                        >
                            Order More
                        </Button>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
}

export default function OrderConfirmationPage() {
    return (
        <Suspense fallback={
            <div className="flex h-screen items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        }>
            <OrderConfirmationContent />
        </Suspense>
    );
}
