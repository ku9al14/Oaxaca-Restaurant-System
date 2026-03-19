'use client';

import { useState, useEffect } from 'react';
import { Order } from '@/types/order';
import { requestAssistance, payOrder } from '@/lib/api';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    ChevronDown,
    ChevronUp,
    Utensils,
    ShoppingBag,
    Bell,
    BellRing,
    CreditCard,
    CheckCircle2,
    Clock,
    ChefHat,
    Truck,
    Loader2,
    User,
    MapPin,
} from 'lucide-react';

interface CustomerOrderCardProps {
    order: Order;
    onOrderUpdate: (updatedOrder: Order) => void;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
    pending: {
        label: 'Pending',
        color: 'text-amber-700',
        bg: 'bg-amber-50 border-amber-200',
        icon: <Clock className="h-3.5 w-3.5" />,
    },
    preparing: {
        label: 'Being Prepared',
        color: 'text-blue-700',
        bg: 'bg-blue-50 border-blue-200',
        icon: <ChefHat className="h-3.5 w-3.5" />,
    },
    ready: {
        label: 'Ready',
        color: 'text-emerald-700',
        bg: 'bg-emerald-50 border-emerald-200',
        icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    },
    delivered: {
        label: 'Delivered',
        color: 'text-gray-600',
        bg: 'bg-gray-50 border-gray-200',
        icon: <Truck className="h-3.5 w-3.5" />,
    },
};

export function CustomerOrderCard({ order, onOrderUpdate }: CustomerOrderCardProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isAlertLoading, setIsAlertLoading] = useState(false);
    const [isPayLoading, setIsPayLoading] = useState(false);
    const [localNeedsAssistance, setLocalNeedsAssistance] = useState(
        order.table_details?.needs_assistance ?? false
    );

    const [elapsedMinutes, setElapsedMinutes] = useState(0);

    const isEatIn = order.location === 'eatin';
    const isActive = !order.has_paid && order.status !== 'delivered';
    const isActiveEatIn = isEatIn && (isActive || !order.has_paid);
    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
    const canPay = order.status === 'delivered' || order.status === 'ready';
    const isPreparing = order.status === 'preparing';

    // Live elapsed time for orders being prepared
    useEffect(() => {
        if (!isPreparing) return;
        const update = () => {
            const seconds = Math.floor((Date.now() - new Date(order.created_at).getTime()) / 1000);
            setElapsedMinutes(Math.floor(seconds / 60));
        };
        update();
        const interval = setInterval(update, 30000);
        return () => clearInterval(interval);
    }, [isPreparing, order.created_at]);

    const handleAlertWaiter = async () => {
        if (!order.table_details?.id) return;
        setIsAlertLoading(true);
        try {
            await requestAssistance(order.table_details.id);
            setLocalNeedsAssistance(true);
            toast.success('Your waiter has been notified!', {
                description: 'They will be with you shortly.',
            });
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Failed to alert waiter');
        } finally {
            setIsAlertLoading(false);
        }
    };

    const handlePay = async () => {
        setIsPayLoading(true);
        try {
            const updated = await payOrder(order.id);
            toast.success('Payment successful!', {
                description: 'Thank you for dining with us.',
            });
            onOrderUpdate(updated);
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Payment failed');
        } finally {
            setIsPayLoading(false);
        }
    };

    return (
        <div
            className={`rounded-xl border-2 overflow-hidden transition-all duration-300 ${
                isActiveEatIn && !order.has_paid
                    ? 'border-primary/30 bg-primary/[0.02] shadow-sm hover:shadow-md'
                    : 'border-border bg-card hover:border-border/80'
            }`}
        >
            {/* Header - always visible */}
            <div
                className={`p-4 ${isActiveEatIn ? 'cursor-pointer' : ''}`}
                onClick={() => isActiveEatIn && setIsExpanded(!isExpanded)}
            >
                <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-foreground">
                                Order #{order.id}
                            </span>

                            {/* Status badge */}
                            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${statusConfig.bg} ${statusConfig.color}`}>
                                {statusConfig.icon}
                                {statusConfig.label}
                            </span>

                            {/* Paid badge */}
                            {order.has_paid && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Paid
                                </span>
                            )}
                        </div>

                        {/* Location & Table */}
                        <div className="flex items-center gap-3 mt-2">
                            {isEatIn ? (
                                <span className="inline-flex items-center gap-1.5 text-sm text-primary font-medium">
                                    <Utensils className="h-3.5 w-3.5" />
                                    Dine-In &middot; Table {order.table_details?.number || order.table}
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground font-medium">
                                    <ShoppingBag className="h-3.5 w-3.5" />
                                    Takeaway
                                </span>
                            )}
                            <span className="text-xs text-muted-foreground">
                                {new Date(order.created_at).toLocaleString()}
                            </span>
                        </div>

                        {/* Wait time indicator for preparing orders */}
                        {isPreparing && (
                            <div className="flex items-center gap-1.5 mt-1.5">
                                <Clock className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
                                <span className="text-sm text-blue-700 font-medium">
                                    {elapsedMinutes < 25
                                        ? `~${25 - elapsedMinutes} min remaining (est.)`
                                        : 'Almost ready!'}
                                </span>
                            </div>
                        )}

                        {/* Prep time for completed orders */}
                        {order.prep_time && order.status !== 'preparing' && (
                            <p className="text-xs text-muted-foreground mt-1">
                                Prepared in {order.prep_time} min
                            </p>
                        )}

                        {/* Summary */}
                        <p className="text-sm text-muted-foreground mt-1">
                            {order.items.length} {order.items.length === 1 ? 'item' : 'items'} &middot; <span className="font-semibold text-foreground">£{parseFloat(order.total_price).toFixed(2)}</span>
                        </p>
                    </div>

                    {/* Expand/Collapse for active eat-in */}
                    {isActiveEatIn && (
                        <div className="flex-shrink-0 mt-1">
                            <div className={`p-2 rounded-full transition-colors ${isExpanded ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                                {isExpanded ? (
                                    <ChevronUp className="h-4 w-4" />
                                ) : (
                                    <ChevronDown className="h-4 w-4" />
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Expandable section for active eat-in orders */}
            <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0'
                }`}
            >
                <div className="border-t border-border/50">
                    {/* Waiter Info */}
                    <div className="px-4 py-3 bg-muted/30">
                        <div className="flex items-center gap-2 text-sm">
                            <div className="p-1.5 rounded-full bg-primary/10">
                                <User className="h-3.5 w-3.5 text-primary" />
                            </div>
                            <span className="text-muted-foreground">Your waiter:</span>
                            <span className="font-semibold text-foreground">
                                {order.table_details?.waiter_name || 'Not yet assigned'}
                            </span>
                        </div>
                        {order.table_details?.number && (
                            <div className="flex items-center gap-2 text-sm mt-1.5">
                                <div className="p-1.5 rounded-full bg-primary/10">
                                    <MapPin className="h-3.5 w-3.5 text-primary" />
                                </div>
                                <span className="text-muted-foreground">Table:</span>
                                <span className="font-semibold text-foreground">
                                    {order.table_details.number} (Seats {order.table_details.size})
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Alert Waiter Button */}
                    {!order.has_paid && (
                        <div className="px-4 py-3 border-t border-border/50">
                            <Button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleAlertWaiter();
                                }}
                                disabled={localNeedsAssistance || isAlertLoading}
                                variant={localNeedsAssistance ? 'outline' : 'default'}
                                className={`w-full transition-all duration-200 ${
                                    localNeedsAssistance
                                        ? 'border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-50 cursor-default'
                                        : 'bg-amber-500 hover:bg-amber-600 text-white shadow-sm hover:shadow-md'
                                }`}
                            >
                                {isAlertLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Alerting...
                                    </>
                                ) : localNeedsAssistance ? (
                                    <>
                                        <BellRing className="mr-2 h-4 w-4 animate-[wiggle_1s_ease-in-out_infinite]" />
                                        Waiter Has Been Alerted
                                    </>
                                ) : (
                                    <>
                                        <Bell className="mr-2 h-4 w-4" />
                                        Call Waiter
                                    </>
                                )}
                            </Button>
                        </div>
                    )}

                    {/* Order Items */}
                    <div className="px-4 py-3 border-t border-border/50">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                            Order Items
                        </p>
                        <div className="space-y-2">
                            {order.items.map((item, idx) => (
                                <div key={idx} className="py-1">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-foreground">
                                            <span className="font-medium text-primary">{item.quantity}x</span>{' '}
                                            {item.menu_item?.name || 'Unknown Item'}
                                        </span>
                                        <span className="font-medium text-foreground">
                                            £{(parseFloat(item.menu_item?.price || '0') * item.quantity).toFixed(2)}
                                        </span>
                                    </div>
                                    {item.customisations && (
                                        <p className="text-xs text-purple-600 mt-0.5 ml-6">{item.customisations}</p>
                                    )}
                                </div>
                            ))}
                            <div className="flex justify-between items-center pt-2 border-t border-dashed border-border/50">
                                <span className="font-semibold text-foreground">Total</span>
                                <span className="font-bold text-lg text-primary">
                                    £{parseFloat(order.total_price).toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Pay Button */}
                    {!order.has_paid && (
                        <div className="px-4 py-4 border-t border-border/50 bg-muted/20">
                            <Button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handlePay();
                                }}
                                disabled={!canPay || isPayLoading}
                                className={`w-full text-base py-5 transition-all duration-200 ${
                                    canPay
                                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg'
                                        : 'bg-muted text-muted-foreground cursor-not-allowed'
                                }`}
                            >
                                {isPayLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Processing Payment...
                                    </>
                                ) : canPay ? (
                                    <>
                                        <CreditCard className="mr-2 h-5 w-5" />
                                        Pay £{parseFloat(order.total_price).toFixed(2)}
                                    </>
                                ) : (
                                    <>
                                        <Clock className="mr-2 h-5 w-5" />
                                        Pay after delivery
                                    </>
                                )}
                            </Button>
                        </div>
                    )}

                    {/* Already paid confirmation */}
                    {order.has_paid && (
                        <div className="px-4 py-4 border-t border-border/50 bg-emerald-50/50">
                            <div className="flex items-center justify-center gap-2 text-emerald-700">
                                <CheckCircle2 className="h-5 w-5" />
                                <span className="font-semibold">Payment Complete</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Non-expandable: simple item list for takeaway or completed orders */}
            {!isActiveEatIn && (
                <div className="px-4 pb-4 space-y-1">
                    {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                                {item.quantity}x {item.menu_item?.name || 'Unknown Item'}
                            </span>
                            <span className="text-foreground">
                                £{(parseFloat(item.menu_item?.price || '0') * item.quantity).toFixed(2)}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
