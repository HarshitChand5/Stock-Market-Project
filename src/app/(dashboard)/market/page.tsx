"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { formatCurrency, formatPercent, formatLargeNumber } from "@/lib/utils";
export default function MarketPage() {
    const [search, setSearch] = useState("");
    const [stocks, setStocks] = useState<any[]>([]);
    const [indices, setIndices] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        async function fetchData() {
            try {
                const [stocksRes, indicesRes] = await Promise.all([
                    fetch("/api/stocks").then(res => res.json()),
                    fetch("/api/stocks?type=indices").then(res => res.json())
                ]);
                
                if (stocksRes.stocks) setStocks(stocksRes.stocks);
                if (indicesRes.indices) setIndices(indicesRes.indices);
            } catch (err) {
                console.error("Failed to fetch market data:", err);
            } finally {
                setLoading(false);
            }
        }
        
        fetchData();
    }, []);

    const filtered = stocks.filter(
        (s) =>
            s.symbol.toLowerCase().includes(search.toLowerCase()) ||
            s.companyName.toLowerCase().includes(search.toLowerCase())
    );

    const gainers = [...stocks].sort((a, b) => b.changePercent - a.changePercent);
    const losers = [...stocks].sort((a, b) => a.changePercent - b.changePercent);

    if (loading) {
        return <div className="flex items-center justify-center min-h-[50vh]"><div className="animate-spin h-8 w-8 border-4 border-emerald-500 rounded-full border-t-transparent"></div></div>;
    }

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold">Market Overview</h1>
                    <p className="text-sm text-muted-foreground mt-1">Real-time market data and analysis</p>
                </div>
                <div className="relative w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search ticker or company..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </div>

            {/* Market Indices */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {indices.map((index) => (
                    <Link key={index.symbol} href={`/stock/${index.symbol}`}>
                        <Card className="hover:border-emerald-500/30 transition-all group h-full cursor-pointer">
                            <CardContent className="p-4">
                                <p className="text-xs text-muted-foreground mb-1">{index.companyName || index.name}</p>
                                <p className="text-xl font-bold">{(index.price || index.value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
                                <div className="flex items-center gap-1.5 mt-1">
                                    {index.change > 0 ? (
                                        <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
                                    ) : (
                                        <ArrowDownRight className="h-3.5 w-3.5 text-red-500" />
                                    )}
                                    <span className={`text-xs font-medium ${index.change > 0 ? "text-emerald-500" : "text-red-500"}`}>
                                        {index.change > 0 ? "+" : ""}{index.change.toFixed(2)} ({formatPercent(index.changePercent)})
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            {/* Tabs: All Stocks, Top Gainers, Top Losers */}
            <Tabs defaultValue="all" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="all">All Stocks</TabsTrigger>
                    <TabsTrigger value="gainers">
                        <TrendingUp className="h-3.5 w-3.5 mr-1" /> Top Gainers
                    </TabsTrigger>
                    <TabsTrigger value="losers">
                        <TrendingDown className="h-3.5 w-3.5 mr-1" /> Top Losers
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="all">
                    <StockTable stocks={filtered} />
                </TabsContent>
                <TabsContent value="gainers">
                    <StockTable stocks={gainers.filter((s) => s.changePercent > 0)} />
                </TabsContent>
                <TabsContent value="losers">
                    <StockTable stocks={losers.filter((s) => s.changePercent < 0)} />
                </TabsContent>
            </Tabs>
        </motion.div>
    );
}

function StockTable({ stocks }: { stocks: any[] }) {
    return (
        <Card>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Symbol</th>
                                <th className="text-left text-xs text-muted-foreground font-medium px-4 py-3">Company</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Price</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Change</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Volume</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">Market Cap</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">52W High</th>
                                <th className="text-right text-xs text-muted-foreground font-medium px-4 py-3">52W Low</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stocks.map((stock) => (
                                <tr key={stock.symbol} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="px-4 py-3">
                                        <Link href={`/stock/${stock.symbol}`} className="flex items-center gap-2 group">
                                            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center">
                                                <span className="text-[10px] font-bold text-emerald-400">{stock.symbol.slice(0, 2)}</span>
                                            </div>
                                            <span className="font-semibold text-sm group-hover:text-emerald-400 transition-colors">{stock.symbol}</span>
                                        </Link>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-muted-foreground">{stock.companyName}</td>
                                    <td className="px-4 py-3 text-sm font-semibold text-right">{formatCurrency(stock.price)}</td>
                                    <td className="px-4 py-3 text-right">
                                        <Badge variant={stock.changePercent > 0 ? "success" : "danger"} className="text-[10px]">
                                            {formatPercent(stock.changePercent)}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-right text-muted-foreground">{formatLargeNumber(stock.volume)}</td>
                                    <td className="px-4 py-3 text-sm text-right text-muted-foreground">{formatLargeNumber(stock.marketCap)}</td>
                                    <td className="px-4 py-3 text-sm text-right">{formatCurrency(stock.high52)}</td>
                                    <td className="px-4 py-3 text-sm text-right">{formatCurrency(stock.low52)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}
