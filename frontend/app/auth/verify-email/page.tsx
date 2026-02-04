'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

function VerifyEmailContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

    useEffect(() => {
        const token = searchParams.get('token');

        if (!token) {
            setStatus('error');
            return;
        }

        async function verifyEmail() {
            try {
                const response = await fetch('http://127.0.0.1:8000/api/users/verify_email/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ token }),
                });

                if (!response.ok) throw new Error('Verification failed');

                setStatus('success');
                toast.success('Email verified successfully!');
            } catch (error) {
                setStatus('error');
                toast.error('Verification failed');
            }
        }

        verifyEmail();
    }, [searchParams]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/50 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle>Email Verification</CardTitle>
                    <CardDescription>
                        {status === 'loading' && 'Verifying your email...'}
                        {status === 'success' && 'Your email has been verified'}
                        {status === 'error' && 'Verification failed'}
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-4">
                    {status === 'loading' && <Loader2 className="h-12 w-12 animate-spin text-primary" />}
                    {status === 'success' && (
                        <>
                            <CheckCircle className="h-12 w-12 text-green-500" />
                            <Button onClick={() => router.push('/auth/login')} className="bg-primary hover:bg-primary/90">
                                Continue to Login
                            </Button>
                        </>
                    )}
                    {status === 'error' && (
                        <>
                            <XCircle className="h-12 w-12 text-destructive" />
                            <Button onClick={() => router.push('/auth/signup')} className="bg-primary hover:bg-primary/90">
                                Try Again
                            </Button>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/50 p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle>Email Verification</CardTitle>
                        <CardDescription>Verifying your email...</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col items-center gap-4">
                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                    </CardContent>
                </Card>
            </div>
        }>
            <VerifyEmailContent />
        </Suspense>
    );
}
