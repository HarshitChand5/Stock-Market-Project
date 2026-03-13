"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
    Plus,
    Trash2,
    TrendingUp,
    TrendingDown,
    DollarSign,
    PieChart,
    ArrowUpRight,
    ArrowDownRight,
} from "lucide-react";
import { mockStocks } from "@/lib/mock-data";
import { formatCurrency, formatPercent } from "@/lib/utils";
import {
    PieChart as RechartsPie,
    Pie,
    Cell,
    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
} from "recharts";
import { generateMockHistory } from "@/lib/mock-data";

interface PortfolioStock {
    symbol: string;
    companyName: string;
    quantity: number;
    purchasePrice: number;
    currentPrice: number;
}

const initialPortfolio: PortfolioStock[] = [];

const COLORS = ["#10b981", "#06b6d4", "#8b5cf6", "#f59e0b", "#ec4899", "#ef4444"];

export default function PortfolioPage() {
    const [portfolio, setPortfolio] = useState<PortfolioStock[]>(initialPortfolio);
    const [showAdd, setShowAdd] = useState(false);
    const [newStock, setNewStock] = useState({ symbol: "", quantity: "", price: "" });
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        fetchPortfolio();
    }, []);

    const fetchPortfolio = async () => {
        try {
            setLoading(true);
            const res = await fetch("/api/portfolio");
            const data = await res.json();

            if (data.portfolio) {
                setPortfolio(data.portfolio);
            }
        } catch (error) {
            console.error("Failed to fetch portfolio:", error);
        } finally {
            setLoading(false);
        }
    };

    const totalValue = portfolio.reduce((sum, s) => sum + s.currentPrice * s.quantity, 0);
    const totalCost = portfolio.reduce((sum, s) => sum + s.purchasePrice * s.quantity, 0);
    const totalGain = totalValue - totalCost;
    const totalGainPercent = (totalGain / totalCost) * 100;

    const pieData = portfolio.map((s) => ({
        name: s.symbol,
        value: s.currentPrice * s.quantity,
    }));

    const portfolioHistory = generateMockHistory(30, totalValue / 700).map((d) => ({
        date: d.date,
        value: d.close * 700,
    }));

    const handleAdd = async () => {
        if (!newStock.symbol || !newStock.quantity || !newStock.price) return;

        try {
            // Find company name if possible
            const stocksRes = await fetch("/api/stocks");
            const stocksData = await stocksRes.json();
            const found = (stocksData.stocks || []).find((s: any) => s.symbol.toUpperCase() === newStock.symbol.toUpperCase());

            const res = await fetch("/api/portfolio", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    symbol: newStock.symbol,
                    companyName: found ? found.companyName : newStock.symbol.toUpperCase(),
                    quantity: newStock.quantity,
                    purchasePrice: newStock.price,
                })
            });

            if (res.ok) {
                fetchPortfolio(); // Refresh
                setNewStock({ symbol: "", quantity: "", price: "" });
                setShowAdd(false);
            }
        } catch (error) {
            console.error("Failed to add stock:", error);
        }
    };

    const handleRemove = async (symbol: string) => {
        try {
            const res = await fetch(`/api/portfolio?symbol=${symbol}`, {
                method: "DELETE"
            });
            if (res.ok) {
                fetchPortfolio(); // Refresh
            }
        } catch (error) {
            console.error("Failed to remove stock:", error);
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-emerald-500 rounded-full border-t-transparent"></div></div>;
    }

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Portfolio Tracker</h1>
                    <p className="text-sm text-muted-foreground mt-1">Track your investments and performance</p>
                </div>
                <Button variant="gradient" size="sm" onClick={() => setShowAdd(!showAdd)}>
                    <Plus className="h-4 w-4 mr-1" /> Add Stock
                </Button>
            </div>

            {/* Add stock form */}
            {showAdd && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                    <Card>
                        <CardContent className="p-4">
                            <div className="flex items-end gap-4">
                                <div className="flex-1 space-y-1">
                                    <Label className="text-xs">Symbol</Label>
                                    <Input placeholder="e.g. AAPL" value={newStock.symbol} onChange={(e) => setNewStock({ ...newStock, symbol: e.target.value })} />
                                </div>
                                <div className="flex-1 space-y-1">
                                    <Label className="text-xs">Quantity</Label>
                                    <Input type="number" placeholder="e.g. 50" value={newStock.quantity} onChange={(e) => setNewStock({ ...newStock, quantity: e.target.value })} />
                                </div>
                                <div className="flex-1 space-y-1">
                                    <Label className="text-xs">Purchase Price ($)</Label>
                                    <Input type="number" step="0.01" placeholder="e.g. 150.00" value={newStock.price} onChange={(e) => setNewStock({ ...newStock, price: e.target.value })} />
                                </div>
                                <Button onClick={handleAdd} variant="gradient">Add</Button>
                                <Button onClick={() => setShowAdd(false)} variant="outline">Cancel</Button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}

            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[
                    { title: "Portfolio Value", value: formatCurrency(totalValue), icon: DollarSign, color: "from-emerald-500 to-green-500" },
                    { title: "Total Invested", value: formatCurrency(totalCost), icon: PieChart, color: "from-cyan-500 to-blue-500" },
                    { title: "Total Gain/Loss", value: `${totalGain >= 0 ? "+" : ""}${formatCurrency(totalGain)}`, icon: totalGain >= 0 ? TrendingUp : TrendingDown, color: totalGain >= 0 ? "from-emerald-500 to-green-500" : "from-red-500 to-rose-500" },
                    { title: "Return %", value: formatPercent(totalGainPercent), icon: totalGainPercent >= 0 ? ArrowUpRight : ArrowDownRight, color: totalGainPercent >= 0 ? "from-emerald-500 to-green-500" : "from-red-500 to-rose-500" },
                ].map((stat, i) => (
                    <Card key={i} className="group hover:border-emerald-500/30 transition-all">
                        <CardContent className="p-5 flex items-start justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">{stat.title}</p>
                                <p className="text-2xl font-bold mt-1">{stat.value}</p>
                            </div>
                            <div className={`h-10 w-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                <stat.icon className="h-5 w-5 text-white" />
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Charts row */}
            <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader><CardTitle className="text-base">Portfolio Performance</CardTitle></CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <AreaChart data={portfolioHistory}>
                                    <defs>
                                        <linearGradient id="portGrad" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
                                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} tickFormatter={(v) => v.slice(5)} />
                                    <YAxis tick={{ fontSize: 11, fill: "hsl(215, 12%, 55%)" }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip contentStyle={{ background: "hsl(220, 18%, 7%)", border: "1px solid hsl(215, 20%, 18%)", borderRadius: "8px", fontSize: "12px" }} formatter={(v: number) => [formatCurrency(v), "Value"]} />
                                    <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fill="url(#portGrad)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                </div>
                <Card>
                    <CardHeader><CardTitle className="text-base">Allocation</CardTitle></CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={220}>
                            <RechartsPie>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} dataKey="value" stroke="none">
                                    {pieData.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ background: "hsl(220, 18%, 7%)", border: "1px solid hsl(215, 20%, 18%)", borderRadius: "8px", fontSize: "12px" }} formatter={(v: number) => [formatCurrency(v)]} />
                            </RechartsPie>
                        </ResponsiveContainer>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {pieData.map((d, i) => (
                                <div key={i} className="flex items-center gap-1.5 text-xs">
                                    <div className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                                    {d.name}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Holdings table */}
            <Card>
                <CardHeader><CardTitle className="text-base">Holdings</CardTitle></CardHeader>
                <CardContent className="p-0">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Stock</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Qty</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Avg Cost</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Current</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Value</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">P/L</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Return</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {portfolio.map((s) => {
                                const value = s.currentPrice * s.quantity;
                                const cost = s.purchasePrice * s.quantity;
                                const pl = value - cost;
                                const plPercent = (pl / cost) * 100;
                                return (
                                    <tr key={s.symbol} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="px-4 py-3">
                                            <div>
                                                <span className="font-semibold text-sm">{s.symbol}</span>
                                                <p className="text-xs text-muted-foreground">{s.companyName}</p>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-right">{s.quantity}</td>
                                        <td className="px-4 py-3 text-sm text-right">{formatCurrency(s.purchasePrice)}</td>
                                        <td className="px-4 py-3 text-sm text-right font-medium">{formatCurrency(s.currentPrice)}</td>
                                        <td className="px-4 py-3 text-sm text-right font-medium">{formatCurrency(value)}</td>
                                        <td className="px-4 py-3 text-right">
                                            <span className={`text-sm font-medium ${pl >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                                                {pl >= 0 ? "+" : ""}{formatCurrency(pl)}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Badge variant={plPercent >= 0 ? "success" : "danger"} className="text-[10px]">
                                                {formatPercent(plPercent)}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleRemove(s.symbol)} className="h-7 w-7 text-muted-foreground hover:text-red-400">
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </CardContent>
            </Card>
        </motion.div>
    );
}
