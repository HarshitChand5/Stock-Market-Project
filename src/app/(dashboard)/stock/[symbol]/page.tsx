"use client";

import React from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    TrendingUp,
    TrendingDown,
    Star,
    Brain,
    Plus,
    ArrowUpRight,
    ArrowDownRight,
    Activity,
    Calendar,
    DollarSign,
    Wallet,
    IndianRupee,
    Briefcase,
    AlertCircle,
    BarChart3
} from "lucide-react";
import { formatCurrency, formatPercent, formatLargeNumber } from "@/lib/utils";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
} from "recharts";

export default function StockDetailPage() {
    const params = useParams();
    const symbol = (params?.symbol as string)?.toUpperCase() || "AAPL";

    const [stock, setStock] = React.useState<any>(null);
    const [history, setHistory] = React.useState<any[]>([]);
    const [prediction, setPrediction] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);

    const [walletBalance, setWalletBalance] = React.useState(0);
    const [portfolioQuantity, setPortfolioQuantity] = React.useState(0);
    const [tradeQuantity, setTradeQuantity] = React.useState<string>("1");
    const [tradeAction, setTradeAction] = React.useState<"BUY"|"SELL">("BUY");
    const [isTrading, setIsTrading] = React.useState(false);
    const [tradeMessage, setTradeMessage] = React.useState<{type: 'error'|'success', text: string} | null>(null);

    React.useEffect(() => {
        async function fetchStock() {
            try {
                const res = await fetch(`/api/stocks/${symbol}`);
                const data = await res.json();
                
                if (data.stock) setStock(data.stock);
                if (data.history) setHistory(data.history);
                
                // Fetch prediction from predict API
                try {
                    const predRes = await fetch(`/api/predict`, {
                         method: 'POST',
                         headers: { 'Content-Type': 'application/json' },
                         body: JSON.stringify({ symbol })
                    });
                    const predData = await predRes.json();
                    if (predData.predictions) setPrediction(predData.predictions); // Assuming predictions array
                } catch (e) {
                    console.error("Prediction fetch failed", e);
                }

                // Fetch Wallet & Portfolio State
                try {
                    const walletRes = await fetch("/api/wallet");
                    const walletData = await walletRes.json();
                    if (walletData.balance !== undefined) setWalletBalance(walletData.balance);
                    
                    const portRes = await fetch("/api/portfolio");
                    const portData = await portRes.json();
                    if (portData.items) {
                        const existing = portData.items.find((i: any) => i.symbol === symbol);
                        if (existing) setPortfolioQuantity(existing.quantity);
                    }
                } catch (e) {
                    console.error("Wallet fetch failed", e);
                }

            } catch (err) {
                console.error("Failed to fetch stock detail:", err);
            } finally {
                setLoading(false);
            }
        }
        fetchStock();
    }, [symbol]);

    if (loading || !stock) {
        return <div className="flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-emerald-500 rounded-full border-t-transparent"></div></div>;
    }

    const isPositive = stock.change > 0;

    const stats = [
        { label: "Open", value: formatCurrency(stock.open) },
        { label: "Previous Close", value: formatCurrency(stock.previousClose) },
        { label: "Day High", value: formatCurrency(stock.dayHigh) },
        { label: "Day Low", value: formatCurrency(stock.dayLow) },
        { label: "52W High", value: formatCurrency(stock.high52) },
        { label: "52W Low", value: formatCurrency(stock.low52) },
        { label: "Volume", value: formatLargeNumber(stock.volume) },
        { label: "Market Cap", value: formatLargeNumber(stock.marketCap) },
    ];

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Stock Header */}
            <div className="flex items-start justify-between">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <h1 className="text-3xl font-bold">{stock.symbol}</h1>
                        <Badge variant={isPositive ? "success" : "danger"}>
                            {isPositive ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                            {formatPercent(stock.changePercent)}
                        </Badge>
                    </div>
                    <p className="text-muted-foreground">{stock.companyName}</p>
                    <div className="flex items-center gap-2 mt-3">
                        <span className="text-4xl font-black">{formatCurrency(stock.price)}</span>
                        <span className={`text-lg font-semibold ${isPositive ? "text-emerald-500" : "text-red-500"}`}>
                            {isPositive ? "+" : ""}{stock.change.toFixed(2)}
                        </span>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                        <Star className="h-4 w-4 mr-1" /> Watchlist
                    </Button>
                    <Button variant="gradient" size="sm">
                        <Plus className="h-4 w-4 mr-1" /> Add to Portfolio
                    </Button>
                </div>
            </div>

            {/* Charts */}
            <Tabs defaultValue="price" className="space-y-4">
                <TabsList className="mb-4">
                    <TabsTrigger value="price">
                        <Activity className="h-3.5 w-3.5 mr-1" /> Price Chart
                    </TabsTrigger>
                    <TabsTrigger value="volume">
                        <BarChart3 className="h-3.5 w-3.5 mr-1" /> Volume
                    </TabsTrigger>
                    <TabsTrigger value="prediction">
                        <Brain className="h-3.5 w-3.5 mr-1" /> AI Prediction
                    </TabsTrigger>
                    <TabsTrigger value="trade" className="text-emerald-500 data-[state=active]:text-emerald-400">
                        <ArrowUpRight className="h-3.5 w-3.5 mr-1" /> Trade
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="trade">
                    <Card className="border-emerald-500/20">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 bg-gradient-to-r from-emerald-500/10 to-transparent">
                            <div>
                                <CardTitle className="text-xl">Execute Trade</CardTitle>
                                <p className="text-sm text-muted-foreground mt-1">Live market order for {stock.symbol}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-muted-foreground">Wallet Balance</p>
                                <p className="font-bold flex items-center justify-end text-emerald-500">
                                    <IndianRupee className="w-3.5 h-3.5 mr-0.5" />
                                    {walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                </p>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div className="flex bg-muted rounded-lg p-1">
                                        <button 
                                            onClick={() => setTradeAction("BUY")}
                                            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${tradeAction === "BUY" ? "bg-emerald-500 text-white shadow-sm" : "text-muted-foreground hover:bg-white/5"}`}
                                        >
                                            BUY
                                        </button>
                                        <button 
                                            onClick={() => setTradeAction("SELL")}
                                            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${tradeAction === "SELL" ? "bg-rose-500 text-white shadow-sm" : "text-muted-foreground hover:bg-white/5"}`}
                                        >
                                            SELL
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-3">
                                        <label className="text-sm font-medium">Quantity (Shares)</label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <input 
                                                type="number" 
                                                min="1"
                                                value={tradeQuantity}
                                                onChange={(e) => setTradeQuantity(e.target.value)}
                                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 pl-9 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Currently Owned: <strong>{portfolioQuantity}</strong> shares</span>
                                            <span>Current price: {formatCurrency(stock.price)}</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="space-y-6 flex flex-col justify-end border-l border-white/10 pl-8">
                                    <div className="bg-background border rounded-lg p-4 space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Order Type</span>
                                            <span className="font-medium">Market Order</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Quantity</span>
                                            <span className="font-medium">{tradeQuantity || 0}</span>
                                        </div>
                                        <div className="border-t border-white/10 my-2 pt-2 flex justify-between">
                                            <span className="font-semibold">Estimated Total</span>
                                            <span className="font-bold text-lg flex items-center">
                                                <IndianRupee className="w-4 h-4 mr-0.5 text-emerald-400" />
                                                {((Number(tradeQuantity) || 0) * stock.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {tradeMessage && (
                                        <div className={`p-3 rounded-lg text-sm flex gap-2 ${tradeMessage.type === 'error' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'}`}>
                                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                            <p>{tradeMessage.text}</p>
                                        </div>
                                    )}

                                    <Button 
                                        onClick={async () => {
                                            setTradeMessage(null);
                                            setIsTrading(true);
                                            try {
                                                const res = await fetch("/api/trade", {
                                                    method: "POST",
                                                    headers: { "Content-Type": "application/json" },
                                                    body: JSON.stringify({
                                                        symbol: stock.symbol,
                                                        action: tradeAction,
                                                        quantity: Number(tradeQuantity)
                                                    })
                                                });
                                                const contentType = res.headers.get("content-type");
                                                let data: any;
                                                if (contentType && contentType.includes("application/json")) {
                                                    data = await res.json();
                                                } else {
                                                    const text = await res.text();
                                                    throw new Error(`Server returned ${res.status}: ${text.slice(0, 100)}`);
                                                }

                                                if (res.ok) {
                                                    setTradeMessage({ type: 'success', text: data.message });
                                                    setWalletBalance(prev => tradeAction === 'BUY' ? prev - (Number(tradeQuantity)*stock.price) : prev + (Number(tradeQuantity)*stock.price));
                                                    setPortfolioQuantity(prev => tradeAction === 'BUY' ? prev + Number(tradeQuantity) : prev - Number(tradeQuantity));
                                                    setTradeQuantity("1");
                                                } else {
                                                    setTradeMessage({ type: 'error', text: data.error || "Unknown error" });
                                                }
                                            } catch (err: any) {
                                                console.error("Trade execution frontend error:", err);
                                                setTradeMessage({ type: 'error', text: `Failed to execute trade: ${err.message}` });
                                            } finally {
                                                setIsTrading(false);
                                            }
                                        }}
                                        disabled={isTrading || !tradeQuantity || Number(tradeQuantity) <= 0}
                                        className={`w-full ${tradeAction === "BUY" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"} text-white font-bold h-12`}
                                    >
                                        {isTrading ? "EXECUTING..." : `CONFIRM ${tradeAction}`}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="price">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-base">Price History</CardTitle>
                            <div className="flex gap-2">
                                {["1W", "1M", "3M", "6M", "1Y"].map((t) => (
                                    <button
                                        key={t}
                                        className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${t === "3M" ? "bg-emerald-500/20 text-emerald-400" : "text-muted-foreground hover:text-foreground"
                                            }`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                                <AreaChart data={history}>
                                    <defs>
                                        <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0.3} />
                                            <stop offset="95%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} tickFormatter={(v) => v.slice(5)} />
                                    <YAxis tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} domain={["auto", "auto"]} />
                                    <Tooltip
                                        contentStyle={{ background: "hsl(220, 18%, 7%)", border: "1px solid hsl(215, 20%, 18%)", borderRadius: "8px", fontSize: "12px" }}
                                        formatter={(v: number) => [formatCurrency(v), "Price"]}
                                    />
                                    <Area type="monotone" dataKey="close" stroke={isPositive ? "#10b981" : "#ef4444"} strokeWidth={2} fill="url(#priceGrad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="volume">
                    <Card>
                        <CardHeader><CardTitle className="text-base">Trading Volume</CardTitle></CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                                <BarChart data={history.slice(-30)}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} tickFormatter={(v) => v.slice(5)} />
                                    <YAxis tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
                                    <Tooltip
                                        contentStyle={{ background: "hsl(220, 18%, 7%)", border: "1px solid hsl(215, 20%, 18%)", borderRadius: "8px", fontSize: "12px" }}
                                        formatter={(v: number) => [formatLargeNumber(v), "Volume"]}
                                    />
                                    <Bar dataKey="volume" fill="#10b981" opacity={0.7} radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="prediction">
                    <Card>
                        <CardHeader className="flex flex-row items-center gap-2 pb-2">
                            <Brain className="h-5 w-5 text-cyan-400" />
                            <CardTitle className="text-base">AI Price Prediction – Next 7 Days</CardTitle>
                            <Badge variant="secondary" className="ml-auto">LSTM Model</Badge>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={400}>
                                <AreaChart data={prediction}>
                                    <defs>
                                        <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} />
                                    <YAxis tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} domain={["auto", "auto"]} />
                                    <Tooltip
                                        contentStyle={{ background: "hsl(220, 18%, 7%)", border: "1px solid hsl(215, 20%, 18%)", borderRadius: "8px", fontSize: "12px" }}
                                        formatter={(v: number) => [formatCurrency(v)]}
                                    />
                                    <Area type="monotone" dataKey="upper" stroke="transparent" fill="#06b6d4" fillOpacity={0.1} name="Upper Bound" />
                                    <Area type="monotone" dataKey="predicted" stroke="#06b6d4" strokeWidth={2.5} fill="url(#predGrad)" name="Predicted" />
                                    <Area type="monotone" dataKey="lower" stroke="transparent" fill="#06b6d4" fillOpacity={0.1} name="Lower Bound" />
                                </AreaChart>
                            </ResponsiveContainer>
                            <p className="text-xs text-muted-foreground mt-3">
                                * Predictions are generated using an LSTM neural network model. Shaded area represents the confidence interval.
                                This is for educational purposes only and not financial advice.
                            </p>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Stats Grid */}
            <Card>
                <CardHeader><CardTitle className="text-base">Key Statistics</CardTitle></CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {stats.map((s, i) => (
                            <div key={i} className="rounded-lg bg-white/5 border border-white/10 p-3">
                                <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                                <p className="text-sm font-semibold">{s.value}</p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}
