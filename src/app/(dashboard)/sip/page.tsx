"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarClock, AlertCircle, TrendingUp, IndianRupee, Loader2, XCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function SIPPage() {
    const [sips, setSips] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [symbol, setSymbol] = useState("");
    const [amount, setAmount] = useState("");
    const [frequency, setFrequency] = useState<"MONTHLY"|"WEEKLY">("MONTHLY");

    const fetchSips = async () => {
        try {
            const res = await fetch("/api/sip");
            if (res.ok) {
                const data = await res.json();
                setSips(data.sips);
            }
        } catch (error) {
            console.error("Failed to fetch SIPs", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSips();
    }, []);

    const handleCreateSIP = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        const numAmount = Number(amount);
        if (!symbol || isNaN(numAmount) || numAmount <= 0) {
            setError("Please provide a valid stock symbol and amount");
            setIsSubmitting(false);
            return;
        }

        try {
            const res = await fetch("/api/sip", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    symbol: symbol.toUpperCase(),
                    amount: numAmount,
                    frequency
                })
            });

            if (res.ok) {
                setSymbol("");
                setAmount("");
                fetchSips();
            } else {
                const data = await res.json();
                setError(data.error || "Failed to create SIP");
            }
        } catch (err) {
            setError("An error occurred");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancel = async (id: string) => {
        try {
            const res = await fetch(`/api/sip?id=${id}`, { method: "DELETE" });
            if (res.ok) {
                fetchSips();
            }
        } catch (error) {
            console.error("Failed to cancel SIP", error);
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center min-h-[50vh]"><Loader2 className="w-8 h-8 animate-spin text-emerald-500" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <CalendarClock className="w-8 h-8 text-emerald-500" /> 
                        Systematic Investment Plans (SIP)
                    </h1>
                    <p className="text-muted-foreground mt-1">Automate your wealth creation journey.</p>
                </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                
                <Card className="md:col-span-1 border-emerald-500/20">
                    <CardHeader>
                        <CardTitle>Create New SIP</CardTitle>
                        <CardDescription>Setup an automated recurring investment.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreateSIP} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="symbol">Stock Symbol</Label>
                                <Input
                                    id="symbol"
                                    placeholder="e.g. RELIANCE.NS"
                                    value={symbol}
                                    onChange={(e) => setSymbol(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="amount">Investment Amount (INR)</Label>
                                <div className="relative">
                                    <IndianRupee className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="amount"
                                        type="number"
                                        placeholder="5000"
                                        className="pl-9"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        required
                                        min="100"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Frequency</Label>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setFrequency("MONTHLY")}
                                        className={`flex-1 py-2 text-sm rounded-md border ${frequency === "MONTHLY" ? "bg-emerald-500/10 border-emerald-500 text-emerald-500 font-semibold" : "border-white/10 text-muted-foreground"}`}
                                    >
                                        Monthly
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFrequency("WEEKLY")}
                                        className={`flex-1 py-2 text-sm rounded-md border ${frequency === "WEEKLY" ? "bg-emerald-500/10 border-emerald-500 text-emerald-500 font-semibold" : "border-white/10 text-muted-foreground"}`}
                                    >
                                        Weekly
                                    </button>
                                </div>
                            </div>
                            
                            {error && (
                                <div className="text-red-500 text-sm flex items-center gap-1 bg-red-500/10 p-2 rounded">
                                    <AlertCircle className="w-4 h-4" /> {error}
                                </div>
                            )}

                            <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={isSubmitting}>
                                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                Start SIP
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Active SIPs list */}
                <div className="md:col-span-2 space-y-4">
                    <h2 className="text-xl font-semibold">Your Active SIPs</h2>
                    {sips.length === 0 ? (
                        <Card className="bg-muted/30 border-dashed">
                            <CardContent className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                                <TrendingUp className="w-12 h-12 mb-3 opacity-20" />
                                <p>You haven't set up any automated investments yet.</p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid gap-3">
                            {sips.map((sip) => (
                                <Card key={sip.id} className={`${!sip.isActive ? 'opacity-50' : ''}`}>
                                    <CardContent className="p-4 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-xl ${sip.isActive ? 'bg-gradient-to-br from-emerald-500/20 to-teal-500/20' : 'bg-muted'}`}>
                                                <TrendingUp className={`w-6 h-6 ${sip.isActive ? 'text-emerald-500' : 'text-muted-foreground'}`} />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg">{sip.symbol}</h3>
                                                <p className="text-sm text-muted-foreground flex items-center gap-2">
                                                    <span className="capitalize">{sip.frequency.toLowerCase()}</span> • 
                                                    <span>₹{sip.amount.toLocaleString('en-IN')} / inst.</span>
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="text-right flex items-center gap-4">
                                            {sip.isActive ? (
                                                <div className="text-right">
                                                    <p className="text-xs text-muted-foreground mb-0.5">Next Deduction</p>
                                                    <p className="font-medium text-sm">{new Date(sip.nextRunDate).toLocaleDateString()}</p>
                                                </div>
                                            ) : (
                                                <span className="text-xs uppercase bg-rose-500/10 text-rose-500 px-2 py-1 rounded-full font-semibold">
                                                    Cancelled
                                                </span>
                                            )}
                                            
                                            {sip.isActive && (
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    className="text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10"
                                                    onClick={() => handleCancel(sip.id)}
                                                    title="Cancel SIP"
                                                >
                                                    <XCircle className="w-5 h-5" />
                                                </Button>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
