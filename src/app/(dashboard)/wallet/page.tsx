"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, ArrowUpRight, ArrowDownRight, History, Loader2, IndianRupee } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import Script from "next/script";

export default function WalletPage() {
    const { data: session } = useSession();
    const [balance, setBalance] = useState<number>(0);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [depositAmount, setDepositAmount] = useState("");
    const [isDepositing, setIsDepositing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchWalletData = async () => {
        try {
            // We'll call a new endpoint to get balance & history
            const res = await fetch("/api/wallet");
            if (res.ok) {
                const data = await res.json();
                setBalance(data.balance);
                setTransactions(data.transactions);
            }
        } catch (error) {
            console.error("Failed to fetch wallet data", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWalletData();
    }, []);

    const handleDeposit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsDepositing(true);

        const amount = Number(depositAmount);
        if (isNaN(amount) || amount <= 0) {
            setError("Please enter a valid amount");
            setIsDepositing(false);
            return;
        }

        try {
            // 1. Create order
            const orderRes = await fetch("/api/wallet/deposit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amount }),
            });

            const orderData = await orderRes.json();
            
            if (!orderRes.ok) {
                throw new Error(orderData.error || "Failed to create order");
            }

            // Handle mock deposit (when Razorpay keys are not in .env)
            if (orderData.mocked) {
                setDepositAmount("");
                fetchWalletData();
                setIsDepositing(false);
                return;
            }

            // 2. Open Razorpay Checkout
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, // Use public key here later or assume it's set
                amount: orderData.amount,
                currency: orderData.currency,
                name: "StockSense AI",
                description: "Wallet Deposit",
                order_id: orderData.orderId,
                handler: async function (response: any) {
                    try {
                        const verifyRes = await fetch("/api/wallet/verify", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature
                            }),
                        });

                        if (verifyRes.ok) {
                            setDepositAmount("");
                            fetchWalletData(); // Refresh balance and history
                        } else {
                            const data = await verifyRes.json();
                            setError(data.error || "Payment verification failed");
                        }
                    } catch (err) {
                         setError("Verification error occurred");
                    }
                },
                prefill: {
                    name: session?.user?.name || "User",
                    email: session?.user?.email || "",
                },
                theme: {
                    color: "#10b981", 
                },
            };

            const rzp = new (window as any).Razorpay(options);
            rzp.on("payment.failed", function (response: any) {
                setError(response.error.description);
            });
            rzp.open();

        } catch (err: any) {
            setError(err.message || "An error occurred during deposit");
        } finally {
            setIsDepositing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
            
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold">Trading Wallet</h1>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Balance & Add Funds */}
                <div className="space-y-6">
                    <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border-emerald-500/20">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Wallet className="w-5 h-5 text-emerald-500" />
                                Available Balance
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold flex items-center">
                                <IndianRupee className="w-8 h-8 mr-1 text-emerald-400" />
                                {balance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>
                            <p className="text-sm text-muted-foreground mt-2">
                                Funds available for purchasing stocks and SIPs.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Add Funds</CardTitle>
                            <CardDescription>Deposit money securely via Razorpay</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleDeposit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="amount">Amount (INR)</Label>
                                    <div className="relative">
                                        <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            id="amount"
                                            type="number"
                                            placeholder="1000"
                                            className="pl-9"
                                            value={depositAmount}
                                            onChange={(e) => setDepositAmount(e.target.value)}
                                            required
                                            min="1"
                                        />
                                    </div>
                                </div>
                                {error && <p className="text-red-500 text-sm">{error}</p>}
                                <Button type="submit" className="w-full" disabled={isDepositing || !depositAmount}>
                                    {isDepositing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                    Deposit Funds
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>

                {/* Transaction History */}
                <Card className="md:col-span-1 border-t-4 border-t-blue-500/50">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <History className="w-5 h-5" />
                            Recent Transactions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {transactions.length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                No transactions yet.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {transactions.map((tx) => (
                                    <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-full ${
                                                ['DEPOSIT', 'SELL'].includes(tx.type) ? 'bg-emerald-500/20 text-emerald-500' : 'bg-rose-500/20 text-rose-500'
                                            }`}>
                                                {['DEPOSIT', 'SELL'].includes(tx.type) ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                                            </div>
                                            <div>
                                                <p className="font-medium text-sm">
                                                    {tx.type === 'BUY' ? `Bought ${tx.quantity} ${tx.assetSymbol}` : 
                                                     tx.type === 'SELL' ? `Sold ${tx.quantity} ${tx.assetSymbol}` : 
                                                     tx.type === 'SIP_DEDUCTION' ? `SIP for ${tx.assetSymbol}` :
                                                     'Wallet Deposit'}
                                                </p>
                                                <p className="text-xs text-muted-foreground">{new Date(tx.createdAt).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className={`font-bold ${['DEPOSIT', 'SELL'].includes(tx.type) ? 'text-emerald-500' : 'text-rose-500'}`}>
                                                {['DEPOSIT', 'SELL'].includes(tx.type) ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                            </p>
                                            <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                                                tx.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-500' :
                                                tx.status === 'PENDING' ? 'bg-yellow-500/20 text-yellow-500' : 'bg-rose-500/20 text-rose-500'
                                            }`}>
                                                {tx.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
